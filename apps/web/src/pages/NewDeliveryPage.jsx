import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { formatBaht, getUnit, parseBaht, priceChange } from '@sushi/shared';
import Stepper from '../components/Stepper.jsx';
import { api } from '../lib/api.js';
import { toDeliveryLines } from '../lib/deliveryLines.js';
import { searchIngredients } from '../lib/searchIngredients.js';
import { stepQuantity } from '../lib/stepQuantity.js';
import PageTitle from '../components/PageTitle.jsx';

// Fresh things get the expiry field open by default; for the rest it is one tap away.
const PERISHABLE = new Set(['fish', 'produce']);

// Under the price field: last time's price, and a warning when it went up.
function PriceHint({ last, price }) {
  if (!last) return null;
  const entered = parseBaht(price);
  const change = Number.isNaN(entered) ? null : priceChange(last.lastCost, entered);
  if (change?.up) {
    return (
      <small className="price-warning" role="status">
        ▲ {change.percent}% more than last time ({formatBaht(last.lastCost)}
        {last.lastSupplierName ? ` from ${last.lastSupplierName}` : ''})
      </small>
    );
  }
  return <small className="muted">Last time: {formatBaht(last.lastCost)}</small>;
}

export default function NewDeliveryPage() {
  const navigate = useNavigate();
  const [ingredients, setIngredients] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [costs, setCosts] = useState({});
  const [supplierId, setSupplierId] = useState('');
  const [rows, setRows] = useState([]);
  const [query, setQuery] = useState('');
  const [note, setNote] = useState('');
  const [problems, setProblems] = useState({});
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([api.listIngredients(), api.listSuppliers(), api.getCosts()])
      .then(([items, list, costList]) => {
        if (!active) return;
        setCosts(Object.fromEntries(costList.map((c) => [c.ingredientId, c])));
        setIngredients(items);
        setSuppliers(list);
      })
      .catch((err) => active && setError(err.message));
    return () => {
      active = false;
    };
  }, []);

  const byId = useMemo(() => Object.fromEntries(ingredients.map((item) => [item.id, item])), [ingredients]);
  const chosen = new Set(rows.map((row) => row.ingredientId));
  const matches = query.trim()
    ? searchIngredients(ingredients, query)
        .filter((item) => !chosen.has(item.id))
        .slice(0, 6)
    : [];

  // What this supplier usually brings, offered as one-tap buttons.
  const usual = supplierId ? ingredients.filter((item) => item.supplierId === supplierId && !chosen.has(item.id)) : [];

  function addRow(item) {
    setRows((current) => [
      ...current,
      { ingredientId: item.id, quantity: '', price: '', expiresOn: '', showExpiry: PERISHABLE.has(item.category) },
    ]);
    setQuery('');
  }

  const updateRow = (id, patch) => {
    setProblems((current) => ({ ...current, [id]: undefined }));
    setRows((current) => current.map((row) => (row.ingredientId === id ? { ...row, ...patch } : row)));
  };
  const removeRow = (id) => setRows((current) => current.filter((row) => row.ingredientId !== id));

  async function save() {
    const { lines, problems: found } = toDeliveryLines(rows);
    setProblems(found);
    if (Object.keys(found).length || lines.length === 0) return;
    setSaving(true);
    setError(null);
    try {
      const delivery = await api.createDelivery({ supplierId: supplierId || null, note, lines });
      navigate('/deliveries', { state: { saved: delivery } });
    } catch (err) {
      setError(err.message);
      if (err.fields?.lineErrors) setProblems(err.fields.lineErrors);
      setSaving(false);
    }
  }

  return (
    <>
      <Link to="/deliveries" className="back-link">
        ‹ Deliveries
      </Link>
      <PageTitle>Log a delivery</PageTitle>

      <div className="form">
        <div className="field">
          <label htmlFor="delivery-supplier">Supplier</label>
          <select id="delivery-supplier" value={supplierId} onChange={(event) => setSupplierId(event.target.value)}>
            <option value="">No supplier / other</option>
            {suppliers.map((supplier) => (
              <option key={supplier.id} value={supplier.id}>
                {supplier.name}
              </option>
            ))}
          </select>
        </div>

        {usual.length > 0 && (
          <div className="usual">
            <span className="muted">Usually from this supplier:</span>
            <div className="chips">
              {usual.map((item) => (
                <button key={item.id} type="button" className="chip" onClick={() => addRow(item)}>
                  + {item.name}
                </button>
              ))}
            </div>
          </div>
        )}

        {rows.length > 0 && (
          <ul className="card-list delivery-rows">
            {rows.map((row) => {
              const item = byId[row.ingredientId];
              const unit = getUnit(item?.unit);
              const step = unit?.step ?? 1;
              return (
                <li key={row.ingredientId} className="delivery-row">
                  <div className="delivery-row-head">
                    <strong>{item?.name}</strong>
                    <button
                      type="button"
                      className="link-button"
                      onClick={() => removeRow(row.ingredientId)}
                      aria-label={`Remove ${item?.name}`}
                    >
                      Remove
                    </button>
                  </div>
                  <div className="delivery-row-body">
                    <Stepper
                      id={`qty-${row.ingredientId}`}
                      label={`${item?.name} delivered`}
                      value={row.quantity}
                      step={step}
                      invalid={Boolean(problems[row.ingredientId])}
                      onChange={(quantity) => updateRow(row.ingredientId, { quantity })}
                      onStep={(direction) =>
                        updateRow(row.ingredientId, { quantity: stepQuantity(row.quantity, step, direction) })
                      }
                    />
                    <span className="muted">{unit?.label ?? item?.unit}</span>
                  </div>
                  <label className="expiry">
                    <span>Price per {unit?.one ?? unit?.label ?? item?.unit}</span>
                    <input
                      className="price-input"
                      inputMode="decimal"
                      placeholder="฿ optional"
                      value={row.price}
                      onChange={(event) => updateRow(row.ingredientId, { price: event.target.value })}
                    />
                  </label>
                  <PriceHint last={costs[row.ingredientId]} price={row.price} />
                  {row.showExpiry ? (
                    <label className="expiry">
                      <span>Use by</span>
                      <input
                        type="date"
                        value={row.expiresOn}
                        onChange={(event) => updateRow(row.ingredientId, { expiresOn: event.target.value })}
                      />
                    </label>
                  ) : (
                    <button
                      type="button"
                      className="link-button"
                      onClick={() => updateRow(row.ingredientId, { showExpiry: true })}
                    >
                      + Add a use-by date
                    </button>
                  )}
                  {problems[row.ingredientId] && <small className="field-error">{problems[row.ingredientId]}</small>}
                </li>
              );
            })}
          </ul>
        )}

        <div className="field">
          <label htmlFor="delivery-add">{rows.length ? 'Add another item' : 'What arrived?'}</label>
          <input
            id="delivery-add"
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
                  <button type="button" onClick={() => addRow(item)}>
                    {item.name}
                  </button>
                </li>
              ))}
            </ul>
          )}
          {query.trim() && matches.length === 0 && <small className="field-help">No matching ingredient.</small>}
        </div>

        <div className="field">
          <label htmlFor="delivery-note">Note (optional)</label>
          <input
            id="delivery-note"
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="Invoice number, anything missing…"
          />
        </div>

        {error && (
          <p className="alert" role="alert">
            {error}
          </p>
        )}
      </div>

      <div className="count-bar">
        <button type="button" className="button button-primary" disabled={saving || rows.length === 0} onClick={save}>
          {saving ? 'Saving…' : `Save delivery${rows.length ? ` (${rows.length})` : ''}`}
        </button>
      </div>
    </>
  );
}
