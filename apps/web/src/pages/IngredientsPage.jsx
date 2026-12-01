import { useCallback, useEffect, useState } from 'react';
import IngredientForm from '../components/IngredientForm.jsx';
import IngredientList from '../components/IngredientList.jsx';
import Sheet from '../components/Sheet.jsx';
import { api } from '../lib/api.js';

export default function IngredientsPage() {
  const [ingredients, setIngredients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    let active = true;
    api
      .listIngredients()
      .then((items) => active && setIngredients(items))
      .catch((err) => active && setError(err.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const closeSheet = useCallback(() => setAdding(false), []);

  async function handleAdd(data) {
    const created = await api.createIngredient(data);
    setIngredients((items) => [...items, created]);
    setAdding(false);
  }

  return (
    <>
      <div className="page-head">
        <h1 className="page-title">Ingredients</h1>
        <button type="button" className="button button-primary" onClick={() => setAdding(true)}>
          + Add
        </button>
      </div>
      {error && (
        <p className="alert" role="alert">
          Could not load ingredients: {error}
        </p>
      )}
      {loading ? <p className="muted">Loading ingredients…</p> : <IngredientList ingredients={ingredients} />}
      {adding && (
        <Sheet title="Add ingredient" onClose={closeSheet}>
          <IngredientForm onSubmit={handleAdd} onCancel={closeSheet} />
        </Sheet>
      )}
    </>
  );
}
