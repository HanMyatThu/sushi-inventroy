import { useEffect, useState } from 'react';
import IngredientList from './components/IngredientList.jsx';
import { api } from './lib/api.js';

export default function App() {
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
    <div className="app">
      <header className="app-header">
        <h1>Sushi Inventory</h1>
        <p>Stock, deliveries and waste for the kitchen.</p>
      </header>
      <main className="app-main">
        {error && (
          <p className="alert" role="alert">
            Could not load ingredients: {error}
          </p>
        )}
        {loading ? <p className="muted">Loading ingredients…</p> : <IngredientList ingredients={ingredients} />}
      </main>
    </div>
  );
}
