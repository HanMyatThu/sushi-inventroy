import { useCallback, useEffect, useMemo, useState } from 'react';
import { formatBaht, getCategory } from '@sushi/shared';
import CsvButton from '../components/CsvButton.jsx';
import IngredientForm from '../components/IngredientForm.jsx';
import IngredientList from '../components/IngredientList.jsx';
import Reminders from '../components/Reminders.jsx';
import Sheet from '../components/Sheet.jsx';
import TodaySummary from '../components/TodaySummary.jsx';
import { api } from '../lib/api.js';
import { useAuth } from '../lib/auth.jsx';
import { bahtCell } from '../lib/csv.js';
import { searchIngredients } from '../lib/searchIngredients.js';
import { stockValue } from '../lib/stockValue.js';
import PageTitle from '../components/PageTitle.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Loading from '../components/Loading.jsx';

const ingredientColumns = (stock, values) => [
  { label: 'Ingredient', value: (i) => i.name },
  { label: 'Category', value: (i) => getCategory(i.category)?.label ?? i.category },
  { label: 'Unit', value: (i) => i.unit },
  { label: 'In stock', value: (i) => stock[i.id]?.quantity ?? '' },
  { label: 'Minimum', value: (i) => i.minLevel ?? '' },
  { label: 'Stock value (THB)', value: (i) => bahtCell(values[i.id]) },
];

export default function IngredientsPage() {
  const [ingredients, setIngredients] = useState([]);
  const [stock, setStock] = useState({});
  const [suppliers, setSuppliers] = useState([]);
  const [costs, setCosts] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState(null);
  const [query, setQuery] = useState('');
  const { isOwner } = useAuth();

  useEffect(() => {
    let active = true;
    Promise.all([api.listIngredients(), api.getStock(), api.listSuppliers(), api.getCosts()])
      .then(([items, levels, supplierList, costList]) => {
        if (!active) return;
        setCosts(Object.fromEntries(costList.map((c) => [c.ingredientId, c])));
        setIngredients(items);
        setSuppliers(supplierList);
        setStock(Object.fromEntries(levels.map((level) => [level.ingredientId, level])));
      })
      .catch((err) => active && setError(err.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const closeSheet = useCallback(() => {
    setAdding(false);
    setEditing(null);
  }, []);

  async function handleAdd(data) {
    const created = await api.createIngredient(data);
    setIngredients((items) => [...items, created]);
    setAdding(false);
  }

  async function handleEdit(data) {
    const updated = await api.updateIngredient(editing.id, data);
    setIngredients((items) => items.map((item) => (item.id === updated.id ? updated : item)));
    setEditing(null);
  }

  async function handleDelete() {
    await api.deleteIngredient(editing.id);
    setIngredients((items) => items.filter((item) => item.id !== editing.id));
    setEditing(null);
  }

  const visible = searchIngredients(ingredients, query);
  const value = useMemo(() => stockValue(ingredients, stock, costs), [ingredients, stock, costs]);

  return (
    <>
      <div className="page-head">
        <PageTitle>Ingredients</PageTitle>
        <div className="page-actions">
          <CsvButton name="ingredients" rows={visible} columns={ingredientColumns(stock, value.byId)} />
          <button type="button" className="button button-primary" onClick={() => setAdding(true)}>
            + Add
          </button>
        </div>
      </div>
      <TodaySummary />
      <Reminders />
      {error && (
        <p className="alert" role="alert">
          Could not load ingredients: {error}
        </p>
      )}
      {ingredients.length > 0 && (
        <input
          type="search"
          className="search"
          placeholder="Search ingredients"
          aria-label="Search ingredients"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      )}
      {loading ? (
        <Loading label="Loading ingredients…" />
      ) : visible.length || !query.trim() ? (
        <>
          {value.total > 0 && (
            <p className="stock-total">
              Stock value <strong>{formatBaht(value.total)}</strong>
              {value.unpriced > 0 && <span className="muted"> · {value.unpriced} in stock without a price yet</span>}
            </p>
          )}
          <IngredientList ingredients={visible} stock={stock} values={value.byId} onSelect={setEditing} />
        </>
      ) : (
        <EmptyState icon="🔍" title={<>No ingredients match “{query.trim()}”</>}>
          Check the spelling, or add it as a new ingredient.
        </EmptyState>
      )}
      {adding && (
        <Sheet title="Add ingredient" onClose={closeSheet}>
          <IngredientForm suppliers={suppliers} onSubmit={handleAdd} onCancel={closeSheet} />
        </Sheet>
      )}
      {editing && (
        <Sheet title={`Edit ${editing.name}`} onClose={closeSheet}>
          <IngredientForm
            key={editing.id}
            initial={editing}
            suppliers={suppliers}
            onSubmit={handleEdit}
            onDelete={isOwner ? handleDelete : undefined}
            onCancel={closeSheet}
            submitLabel="Save changes"
          />
        </Sheet>
      )}
    </>
  );
}
