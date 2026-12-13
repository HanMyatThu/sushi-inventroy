import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { dishCost, dishMargin, formatBaht, getUnit } from '@sushi/shared';
import DishForm from '../components/DishForm.jsx';
import Sheet from '../components/Sheet.jsx';
import { api } from '../lib/api.js';
import { useAuth } from '../lib/auth.jsx';
import Loading from '../components/Loading.jsx';

// Food cost, margin and a note when some ingredients have no price yet.
function CostSummary({ price, cost, unpriced, lines }) {
  if (unpriced === lines) {
    return (
      <p className="dish-cost muted dish-cost-note">
        No prices yet for these ingredients. Food cost shows up once deliveries are logged with a price.
      </p>
    );
  }
  const margin = dishMargin(price, cost);
  return (
    <dl className="dish-cost">
      <div>
        <dt>Food cost</dt>
        <dd>
          {formatBaht(cost)}
          {margin.percent !== null && <span className="muted"> · {margin.percent}% of price</span>}
        </dd>
      </div>
      <div>
        <dt>Margin</dt>
        <dd className={margin.amount < 0 ? 'waste-cost' : undefined}>{formatBaht(margin.amount)}</dd>
      </div>
      {unpriced > 0 && (
        <p className="muted dish-cost-note">
          {unpriced === 1 ? '1 ingredient has' : `${unpriced} ingredients have`} no price yet, so the real cost is
          higher. Prices come from deliveries.
        </p>
      )}
    </dl>
  );
}

const toRows = (recipe) => recipe.map((line) => ({ ingredientId: line.ingredientId, quantity: String(line.quantity) }));

// One dish: its price, and the recipe (how much of each ingredient one
// portion uses, in the ingredient's own unit).
export default function DishPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [dish, setDish] = useState(null);
  const [ingredients, setIngredients] = useState([]);
  const [costs, setCosts] = useState({});
  const [rows, setRows] = useState([]);
  const [saved, setSaved] = useState([]);
  const [error, setError] = useState(null);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState(null);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const { isOwner } = useAuth();

  useEffect(() => {
    let active = true;
    Promise.all([api.getMenuItem(id), api.listIngredients(), api.getCosts()])
      .then(([item, items, costList]) => {
        if (!active) return;
        setCosts(Object.fromEntries(costList.map((c) => [c.ingredientId, c.averageCost])));
        setDish(item);
        setIngredients(items);
        setRows(toRows(item.recipe));
        setSaved(toRows(item.recipe));
      })
      .catch((err) => active && setError(err.message));
    return () => {
      active = false;
    };
  }, [id]);

  const byId = useMemo(() => new Map(ingredients.map((item) => [item.id, item])), [ingredients]);
  const unused = ingredients.filter((item) => !rows.some((row) => row.ingredientId === item.id));
  const dirty = JSON.stringify(rows) !== JSON.stringify(saved);
  const close = useCallback(() => setEditing(false), []);
  // Follows the rows as they are typed, so the cost updates before saving.
  const cost = dishCost(
    rows.map((row) => ({ ingredientId: row.ingredientId, quantity: Number(row.quantity) || 0 })),
    costs,
  );

  function update(ingredientId, quantity) {
    setStatus(null);
    setRows((current) => current.map((row) => (row.ingredientId === ingredientId ? { ...row, quantity } : row)));
  }

  function add(event) {
    const ingredientId = event.target.value;
    if (!ingredientId) return;
    setStatus(null);
    setRows((current) => [...current, { ingredientId, quantity: '' }]);
  }

  function remove(ingredientId) {
    setStatus(null);
    setRows((current) => current.filter((row) => row.ingredientId !== ingredientId));
  }

  async function saveRecipe() {
    setSaving(true);
    setErrors({});
    try {
      const lines = rows.map((row) => ({ ingredientId: row.ingredientId, quantity: Number(row.quantity) || 0 }));
      const recipe = await api.setRecipe(id, lines);
      setRows(toRows(recipe));
      setSaved(toRows(recipe));
      setStatus('Recipe saved.');
    } catch (err) {
      setErrors(err.fields ?? { lines: err.message });
    } finally {
      setSaving(false);
    }
  }

  async function handleEdit(data) {
    const updated = await api.updateMenuItem(id, data);
    setDish((current) => ({ ...current, ...updated }));
    close();
  }

  async function handleDelete() {
    await api.deleteMenuItem(id);
    navigate('/menu');
  }

  return (
    <>
      <Link to="/menu" className="back-link">
        ‹ Menu
      </Link>
      {error && (
        <p className="alert" role="alert">
          Could not load this dish: {error}
        </p>
      )}
      {!dish ? (
        !error && <Loading label="Loading dish…" />
      ) : (
        <>
          <div className="page-head">
            <div>
              <h1 className="page-title">{dish.name}</h1>
              <p className="dish-price">{formatBaht(dish.price)}</p>
            </div>
            {isOwner && (
              <button type="button" className="button button-ghost" onClick={() => setEditing(true)}>
                Edit
              </button>
            )}
          </div>

          {rows.length > 0 && <CostSummary price={dish.price} lines={rows.length} {...cost} />}

          <h2 className="group-head">Recipe, per portion</h2>
          {rows.length === 0 ? (
            <p className="muted">No ingredients yet. Add what one portion uses.</p>
          ) : (
            <ul className="card-list">
              {rows.map((row) => {
                const item = byId.get(row.ingredientId);
                const unit = getUnit(item?.unit);
                return (
                  <li key={row.ingredientId} className="recipe-line">
                    <label className="recipe-name" htmlFor={`qty-${row.ingredientId}`}>
                      {item?.name ?? 'Removed ingredient'}
                    </label>
                    <input
                      id={`qty-${row.ingredientId}`}
                      className="recipe-qty"
                      inputMode="decimal"
                      value={row.quantity}
                      onChange={(event) => update(row.ingredientId, event.target.value)}
                      aria-invalid={Boolean(errors[row.ingredientId])}
                    />
                    <span className="muted">{unit?.label ?? item?.unit}</span>
                    <button
                      type="button"
                      className="link-button"
                      onClick={() => remove(row.ingredientId)}
                      aria-label={`Remove ${item?.name ?? 'ingredient'}`}
                    >
                      Remove
                    </button>
                    {errors[row.ingredientId] && <small className="field-error">{errors[row.ingredientId]}</small>}
                  </li>
                );
              })}
            </ul>
          )}

          {unused.length > 0 && (
            <label className="field recipe-add">
              <span>Add an ingredient</span>
              <select value="" onChange={add}>
                <option value="">Choose…</option>
                {unused.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </label>
          )}

          {errors.lines && (
            <p className="alert" role="alert">
              {errors.lines}
            </p>
          )}
          <div className="recipe-actions">
            <span className="muted" role="status">
              {status ?? (dirty ? 'Unsaved changes' : '')}
            </span>
            <button type="button" className="button button-primary" onClick={saveRecipe} disabled={saving || !dirty}>
              {saving ? 'Saving…' : 'Save recipe'}
            </button>
          </div>

          {editing && (
            <Sheet title={`Edit ${dish.name}`} onClose={close}>
              <DishForm
                initial={dish}
                onSubmit={handleEdit}
                onDelete={handleDelete}
                onCancel={close}
                submitLabel="Save changes"
              />
            </Sheet>
          )}
        </>
      )}
    </>
  );
}
