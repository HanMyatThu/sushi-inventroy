import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { formatBaht, localToday } from '@sushi/shared';
import Stepper from '../components/Stepper.jsx';
import { api } from '../lib/api.js';
import PageTitle from '../components/PageTitle.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Loading from '../components/Loading.jsx';

const parseCount = (text) => (text.trim() === '' ? 0 : /^\d+$/.test(text.trim()) ? Number(text) : NaN);

// "Tue 8 Dec", read as a local date (a bare YYYY-MM-DD would be parsed as UTC).
const dayLabel = (iso) =>
  new Date(`${iso}T00:00`).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });

// At closing time: how many portions of each dish sold. Saving the same day
// again replaces it, so the numbers can be corrected the next morning.
export default function SalesPage() {
  const [date, setDate] = useState(localToday);
  const [dishes, setDishes] = useState([]);
  const [values, setValues] = useState({});
  const [logged, setLogged] = useState(null);
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState(null);

  useEffect(() => {
    let active = true;
    Promise.all([api.listMenu(), api.listSales()])
      .then(([menu, days]) => {
        if (!active) return;
        setDishes(menu);
        setRecent(days);
      })
      .catch((err) => active && setError(err.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  // Load what was already logged for the chosen day. The day list says which
  // days have sales, so a day with nothing logged is not fetched at all.
  const loggedDay = recent.some((day) => day.soldOn === date);
  useEffect(() => {
    let active = true;
    if (!loggedDay) {
      setLogged(null);
      setValues({});
      return undefined;
    }
    api
      .getSales(date)
      .then((day) => {
        if (!active) return;
        setLogged(day);
        setValues(Object.fromEntries(day.lines.map((line) => [line.menuItemId, String(line.quantity)])));
      })
      .catch((err) => active && setError(err.message));
    return () => {
      active = false;
    };
  }, [date, loggedDay]);

  const parsed = useMemo(
    () => dishes.map((dish) => ({ dish, quantity: parseCount(values[dish.id] ?? '') })),
    [dishes, values],
  );
  const invalid = parsed.some((row) => Number.isNaN(row.quantity));
  const total = parsed.reduce((sum, row) => sum + (row.quantity || 0), 0);
  const revenue = parsed.reduce((sum, row) => sum + (row.quantity || 0) * row.dish.price, 0);

  function chooseDay(day) {
    setStatus(null);
    setDate(day);
  }

  function setValue(id, value) {
    setStatus(null);
    setValues((current) => ({ ...current, [id]: value }));
  }

  async function save() {
    setSaving(true);
    setError(null);
    try {
      const lines = parsed
        .filter((row) => row.quantity > 0)
        .map((row) => ({ menuItemId: row.dish.id, quantity: row.quantity }));
      const day = await api.saveSales(date, lines);
      setLogged(day);
      setRecent(await api.listSales());
      setStatus(`Saved. ${day.usage.length} ingredients taken off stock.`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <Link to="/more" className="back-link">
        ‹ More
      </Link>
      <PageTitle>End of day sales</PageTitle>
      <label className="field sales-date">
        <span>Day</span>
        <input
          type="date"
          value={date}
          max={localToday()}
          onChange={(event) => event.target.value && chooseDay(event.target.value)}
        />
      </label>
      {logged && !status && <p className="notice">Already logged for this day. Saving again replaces it.</p>}
      {error && (
        <p className="alert" role="alert">
          {error}
        </p>
      )}
      {loading ? (
        <Loading label="Loading…" />
      ) : dishes.length === 0 ? (
        <EmptyState icon="🍱" title="No dishes on the menu yet">
          <Link to="/menu">Add your dishes</Link> first, then log what sold here.
        </EmptyState>
      ) : (
        <>
          <ul className="count-list">
            {parsed.map(({ dish, quantity }) => (
              <li key={dish.id} className="count-row">
                <label className="count-name" htmlFor={`sold-${dish.id}`}>
                  {dish.name}
                  <small>
                    {formatBaht(dish.price)}
                    {dish.recipe.length === 0 && ' · no recipe, stock not changed'}
                  </small>
                </label>
                <Stepper
                  id={`sold-${dish.id}`}
                  label={dish.name}
                  value={values[dish.id] ?? ''}
                  step={1}
                  invalid={Number.isNaN(quantity)}
                  onChange={(next) => setValue(dish.id, next)}
                  onStep={(direction) => setValue(dish.id, String(Math.max(0, (quantity || 0) + direction)))}
                />
              </li>
            ))}
          </ul>
          <div className="count-bar sales-bar">
            <span role="status">
              {status ?? (
                <>
                  {total} {total === 1 ? 'dish' : 'dishes'} · <strong>{formatBaht(revenue)}</strong>
                </>
              )}
            </span>
            <button type="button" className="button button-primary" onClick={save} disabled={saving || invalid}>
              {saving ? 'Saving…' : 'Save sales'}
            </button>
          </div>
        </>
      )}
      {recent.length > 0 && (
        <>
          <h2 className="group-head">Recent days</h2>
          <ul className="card-list">
            {recent.slice(0, 7).map((day) => (
              <li key={day.soldOn}>
                <button type="button" className="menu-link dish-link" onClick={() => chooseDay(day.soldOn)}>
                  <strong>{dayLabel(day.soldOn)}</strong>
                  <span className="dish-price">{formatBaht(day.revenue)}</span>
                  <span className="muted dish-meta">{day.dishes} dishes</span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
