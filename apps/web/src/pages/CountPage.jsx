import { useEffect, useMemo, useState } from 'react';
import { compareByCategory, getUnit } from '@sushi/shared';
import Stepper from '../components/Stepper.jsx';
import { api } from '../lib/api.js';
import { parseQuantity, stepQuantity } from '../lib/stepQuantity.js';

// Count what is on the shelves. Each field starts at the current stock, so
// staff only change what is different and confirm the rest.
export default function CountPage() {
  const [ingredients, setIngredients] = useState([]);
  const [values, setValues] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(null);

  useEffect(() => {
    let active = true;
    Promise.all([api.listIngredients(), api.getStock()])
      .then(([items, levels]) => {
        if (!active) return;
        setIngredients([...items].sort(compareByCategory));
        setValues(
          Object.fromEntries(levels.map((l) => [l.ingredientId, l.quantity === null ? '' : String(l.quantity)])),
        );
      })
      .catch((err) => active && setError(err.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const lines = useMemo(
    () =>
      ingredients
        .map((item) => ({ ingredientId: item.id, quantity: parseQuantity(values[item.id]) }))
        .filter((line) => line.quantity !== null),
    [ingredients, values],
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
      const count = await api.createCount({ lines });
      setSaved(count);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <p className="muted">Loading ingredients…</p>;

  return (
    <>
      <h1 className="page-title">Count</h1>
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
      {ingredients.length === 0 ? (
        <div className="empty">
          <strong>Nothing to count yet</strong>
          <p>Add ingredients first, then come back here to count them.</p>
        </div>
      ) : (
        <ul className="count-list">
          {ingredients.map((item) => {
            const unit = getUnit(item.unit);
            const value = values[item.id] ?? '';
            return (
              <li key={item.id} className="count-row">
                <label htmlFor={`count-${item.id}`} className="count-name">
                  {item.name}
                  <small>{unit?.label ?? item.unit}</small>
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
            onClick={save}
          >
            {saving ? 'Saving…' : `Save count (${lines.length})`}
          </button>
        </div>
      )}
    </>
  );
}
