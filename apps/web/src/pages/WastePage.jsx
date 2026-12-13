import { useEffect, useMemo, useState } from 'react';
import { WASTE_REASONS, formatBaht, getUnit, getWasteReason } from '@sushi/shared';
import CsvButton from '../components/CsvButton.jsx';
import Stepper from '../components/Stepper.jsx';
import { api } from '../lib/api.js';
import { useAuth } from '../lib/auth.jsx';
import { bahtCell } from '../lib/csv.js';
import { formatQuantity } from '../lib/format.js';
import { groupByDay } from '../lib/groupByDay.js';
import { searchIngredients } from '../lib/searchIngredients.js';
import { parseQuantity, stepQuantity } from '../lib/stepQuantity.js';
import PageTitle from '../components/PageTitle.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Loading from '../components/Loading.jsx';

const time = (iso) => new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

const WASTE_COLUMNS = [
  { label: 'When', value: (e) => new Date(e.wastedAt).toLocaleString('en-GB') },
  { label: 'Ingredient', value: (e) => e.name },
  { label: 'Quantity', value: (e) => e.quantity },
  { label: 'Unit', value: (e) => e.unit },
  { label: 'Reason', value: (e) => getWasteReason(e.reason)?.label ?? e.reason },
  { label: 'Note', value: (e) => e.note },
  { label: 'Cost (THB)', value: (e) => bahtCell(e.cost) },
];

// Log what was thrown away: pick the ingredient, how much, and why.
export default function WastePage() {
  const [ingredients, setIngredients] = useState([]);
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [query, setQuery] = useState('');
  const [picked, setPicked] = useState(null);
  const [quantity, setQuantity] = useState('');
  const [reason, setReason] = useState('expired');
  const [saving, setSaving] = useState(false);
  const { isOwner } = useAuth();

  useEffect(() => {
    let active = true;
    Promise.all([api.listIngredients(), api.listWaste()])
      .then(([items, list]) => {
        if (!active) return;
        setIngredients(items);
        setEntries(list);
      })
      .catch((err) => active && setError(err.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const matches = useMemo(
    () => (query.trim() && !picked ? searchIngredients(ingredients, query).slice(0, 6) : []),
    [ingredients, query, picked],
  );
  const unit = getUnit(picked?.unit);
  const step = unit?.step ?? 1;
  const amount = parseQuantity(quantity);
  const canSave = picked && amount > 0 && !saving;

  function reset() {
    setPicked(null);
    setQuery('');
    setQuantity('');
  }

  async function save() {
    setSaving(true);
    setError(null);
    try {
      const entry = await api.createWaste({ ingredientId: picked.id, quantity: amount, reason });
      setEntries((list) => [entry, ...list]);
      reset();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function undo(id) {
    try {
      await api.deleteWaste(id);
      setEntries((list) => list.filter((entry) => entry.id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      <div className="page-head">
        <PageTitle>Waste</PageTitle>
        <CsvButton name="waste" rows={entries} columns={WASTE_COLUMNS} />
      </div>
      {error && (
        <p className="alert" role="alert">
          {error}
        </p>
      )}

      <section className="waste-form" aria-label="Log waste">
        {picked ? (
          <>
            <div className="delivery-row-head">
              <strong>{picked.name}</strong>
              <button type="button" className="link-button" onClick={reset}>
                Change
              </button>
            </div>
            <div className="delivery-row-body">
              <Stepper
                id="waste-qty"
                label={`${picked.name} thrown away`}
                value={quantity}
                step={step}
                onChange={setQuantity}
                onStep={(direction) => setQuantity(stepQuantity(quantity, step, direction))}
              />
              <span className="muted">{unit?.label ?? picked.unit}</span>
            </div>
            <div className="segmented" role="group" aria-label="Reason">
              {WASTE_REASONS.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  className="segment"
                  aria-pressed={reason === r.id}
                  onClick={() => setReason(r.id)}
                >
                  {r.label}
                </button>
              ))}
            </div>
            <button type="button" className="button button-primary" disabled={!canSave} onClick={save}>
              {saving ? 'Saving…' : 'Log waste'}
            </button>
          </>
        ) : (
          <div className="field">
            <label htmlFor="waste-search">What was thrown away?</label>
            <input
              id="waste-search"
              type="search"
              placeholder="Type an ingredient, e.g. salmon"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              autoComplete="off"
            />
            {matches.length > 0 && (
              <ul className="suggestions" aria-label="Matching ingredients">
                {matches.map((item) => (
                  <li key={item.id}>
                    <button type="button" onClick={() => setPicked(item)}>
                      {item.name}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </section>

      {loading ? (
        <Loading label="Loading…" />
      ) : entries.length === 0 ? (
        <EmptyState icon="🗑️" title="Nothing thrown away yet">
          Logging waste keeps the stock right and shows what is being lost.
        </EmptyState>
      ) : (
        groupByDay(entries, 'wastedAt').map((group) => (
          <section key={group.day} className="ingredient-group" aria-label={group.label}>
            <div className="group-head">
              <h2>{group.label}</h2>
              {group.items.some((entry) => entry.cost) && (
                <span className="waste-cost">
                  {formatBaht(group.items.reduce((sum, entry) => sum + (entry.cost ?? 0), 0))} lost
                </span>
              )}
            </div>
            <ul className="card-list">
              {group.items.map((entry) => (
                <li key={entry.id} className="waste-entry">
                  <span>
                    <strong>{entry.name}</strong>
                    <span className="muted">
                      {' · '}
                      {getWasteReason(entry.reason)?.label ?? entry.reason}
                    </span>
                    <small className="delivery-note">{time(entry.wastedAt)}</small>
                  </span>
                  <span className="waste-amount">
                    {formatQuantity(entry.quantity, entry.unit)}
                    {entry.cost !== null && entry.cost !== undefined && (
                      <small className="waste-cost">{formatBaht(entry.cost)}</small>
                    )}
                    {isOwner && (
                      <button
                        type="button"
                        className="link-button"
                        onClick={() => undo(entry.id)}
                        aria-label={`Undo ${entry.name}`}
                      >
                        Undo
                      </button>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ))
      )}
    </>
  );
}
