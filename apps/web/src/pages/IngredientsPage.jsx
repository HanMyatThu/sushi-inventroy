import { useEffect, useState } from 'react';
import IngredientList from '../components/IngredientList.jsx';
import { api } from '../lib/api.js';

export default function IngredientsPage() {
  const [ingredients, setIngredients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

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

  return (
    <>
      <h1 className="page-title">Ingredients</h1>
      {error && (
        <p className="alert" role="alert">
          Could not load ingredients: {error}
        </p>
      )}
      {loading ? <p className="muted">Loading ingredients…</p> : <IngredientList ingredients={ingredients} />}
    </>
  );
}
