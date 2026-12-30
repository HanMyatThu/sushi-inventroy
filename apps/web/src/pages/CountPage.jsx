import { useCallback, useEffect, useMemo, useState } from 'react';
import { STORAGE_AREAS, compareByCategory, getUnit } from '@sushi/shared';
import { Link } from 'react-router-dom';
import Sheet from '../components/Sheet.jsx';
import Stepper from '../components/Stepper.jsx';
import { api } from '../lib/api.js';
import { countChanges } from '../lib/countChanges.js';
import { formatQuantity } from '../lib/format.js';
import { relativeDay } from '../lib/relativeDay.js';
import { parseQuantity, stepQuantity } from '../lib/stepQuantity.js';
import PageTitle from '../components/PageTitle.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Loading from '../components/Loading.jsx';

// Count what is on the shelves. Each field starts at the current stock, so
// staff only change what is different and confirm the rest.
export default function CountPage() {
  const [ingredients, setIngredients] = useState([]);
  const [values, setValues] = useState({});
  // Stock before this count, to show what changed.
  const [baseline, setBaseline] = useState({});
  const [countedAt, setCountedAt] = useState({});
  const [reviewing, setReviewing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(null);
  // null means every area at once.
  const [area, setArea] = useState(null);

  useEffect(() => {
    let active = true;
    Promise.all([api.listIngredients(), api.getStock()])
      .then(([items, levels]) => {
        if (!active) return;
        setIngredients([...items].sort(compareByCategory));
        setValues(
          Object.fromEntries(levels.map((l) => [l.ingredientId, l.quantity === null ? '' : String(l.quantity)])),
        );
        // What stock was before this count, and when each item was last counted,
        // so the review shows real changes and each row says when it was counted.
        setBaseline(Object.fromEntries(levels.map((l) => [l.ingredientId, l.quantity])));
        setCountedAt(Object.fromEntries(levels.filter((l) => l.countedAt).map((l) => [l.ingredientId, l.countedAt])));
      })
      .catch((err) => active && setError(err.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const inArea = useMemo(
    () => (area ? ingredients.filter((item) => item.area === area) : ingredients),
    [ingredients, area],
  );
  const areasInUse = STORAGE_AREAS.filter((a) => ingredients.some((item) => item.area === a.id));

  const lines = useMemo(
    () =>
      inArea
        .map((item) => ({ ingredientId: item.id, quantity: parseQuantity(values[item.id]) }))
        .filter((line) => line.quantity !== null),
    [inArea, values],
  );
  const invalid = lines.some((line) => Number.isNaN(line.quantity));

  const setValue = (id, value) => {
    setSaved(null);
    setValues((current) => ({ ...current, [id]: value }));
  };

  async function save() {
    setSaving(true);
    setError(null);
    try {
      const count = await api.createCount({ area, lines });
      setSaved(count);
      setBaseline((current) => ({
        ...current,
        ...Object.fromEntries(count.lines.map((line) => [line.ingredientId, line.quantity])),
      }));
      setCountedAt((current) => ({
        ...current,
        ...Object.fromEntries(count.lines.map((line) => [line.ingredientId, count.countedAt])),
      }));
      setReviewing(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  const closeReview = useCallback(() => setReviewing(false), []);
  const review = reviewing ? countChanges(inArea, baseline, values) : null;

  if (loading) return <Loading label="Loading ingredients…" />;

  return (
    <>
      <div className="page-head">
        <PageTitle>Count</PageTitle>
        <Link to="/count/sheet" className="button button-ghost csv-button">
          Print sheet
        </Link>
      </div>
      {error && (
        <p className="alert" role="alert">
          {error}
        </p>
      )}
      {saved && (
        <p className="notice" role="status">
          Saved a count of {saved.lineCount} ingredients.
        </p>
      )}
      {areasInUse.length > 1 && (
        <div className="segmented" role="group" aria-label="Storage area">
          {[{ id: null, label: 'All' }, ...areasInUse].map((a) => (
            <button
              key={a.id ?? 'all'}
              type="button"
              className="segment"
              aria-pressed={area === a.id}
              onClick={() => {
                setArea(a.id);
                setSaved(null);
              }}
            >
              {a.label}
            </button>
          ))}
        </div>
      )}
      {ingredients.length === 0 ? (
        <EmptyState icon="📦" title="Nothing to count yet" action={{ to: '/', label: 'Add ingredients' }}>
          Add ingredients first, then come back here to count them.
        </EmptyState>
      ) : (
        <ul className="count-list">
          {inArea.map((item) => {
            const unit = getUnit(item.unit);
            const value = values[item.id] ?? '';
            return (
              <li key={item.id} className="count-row">
                <label htmlFor={`count-${item.id}`} className="count-name">
                  {item.name}
                  <small>
                    {unit?.label ?? item.unit}
                    {' · '}
                    {countedAt[item.id] ? `counted ${relativeDay(countedAt[item.id])}` : 'never counted'}
                  </small>
                </label>
                <Stepper
                  id={`count-${item.id}`}
                  label={item.name}
                  value={value}
                  step={unit?.step ?? 1}
                  invalid={Number.isNaN(parseQuantity(value))}
                  onChange={(next) => setValue(item.id, next)}
                  onStep={(direction) => setValue(item.id, stepQuantity(value, unit?.step ?? 1, direction))}
                />
              </li>
            );
          })}
        </ul>
      )}
      {ingredients.length > 0 && (
        <div className="count-bar">
          <button
            type="button"
            className="button button-primary"
            disabled={saving || invalid || lines.length === 0}
            onClick={() => setReviewing(true)}
          >
            Review count ({lines.length})
          </button>
        </div>
      )}
      {review && (
        <Sheet title="Check before saving" onClose={closeReview}>
          {review.changed.length === 0 ? (
            <p>Nothing changed since the last count. Saving confirms the stock is still right.</p>
          ) : (
            <ul className="review-list">
              {review.changed.map(({ item, before, after }) => (
                <li key={item.id}>
                  <span className="review-name">{item.name}</span>
                  <span className="review-values">
                    {before === null ? (
                      <span className="muted">new</span>
                    ) : (
                      <s className="muted">{formatQuantity(before, item.unit)}</s>
                    )}{' '}
                    → <strong>{formatQuantity(after, item.unit)}</strong>
                  </span>
                </li>
              ))}
            </ul>
          )}
          <p className="muted review-summary">
            {review.unchanged} unchanged
            {review.skipped > 0 && `, ${review.skipped} left empty and not saved`}
          </p>
          {error && (
            <p className="alert" role="alert">
              {error}
            </p>
          )}
          <div className="form-actions">
            <button type="button" className="button button-ghost" onClick={closeReview}>
              Back
            </button>
            <button type="button" className="button button-primary" onClick={save} disabled={saving}>
              {saving ? 'Saving…' : 'Save count'}
            </button>
          </div>
        </Sheet>
      )}
    </>
  );
}
