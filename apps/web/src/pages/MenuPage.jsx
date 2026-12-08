import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { formatBaht } from '@sushi/shared';
import DishForm from '../components/DishForm.jsx';
import Sheet from '../components/Sheet.jsx';
import { api } from '../lib/api.js';

export default function MenuPage() {
  const navigate = useNavigate();
  const [dishes, setDishes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    let active = true;
    api
      .listMenu()
      .then((list) => active && setDishes(list))
      .catch((err) => active && setError(err.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const close = useCallback(() => setAdding(false), []);

  // A new dish goes straight to its page, where the recipe is filled in.
  async function handleAdd(data) {
    const created = await api.createMenuItem(data);
    navigate(`/menu/${created.id}`);
  }

  return (
    <>
      <Link to="/more" className="back-link">
        ‹ More
      </Link>
      <div className="page-head">
        <h1 className="page-title">Menu</h1>
        <button type="button" className="button button-primary" onClick={() => setAdding(true)}>
          + Add
        </button>
      </div>
      {error && (
        <p className="alert" role="alert">
          Could not load the menu: {error}
        </p>
      )}
      {loading ? (
        <p className="muted">Loading menu…</p>
      ) : dishes.length === 0 ? (
        <div className="empty">
          <strong>No dishes yet</strong>
          <p>Add the dishes you sell, then what goes into each one.</p>
        </div>
      ) : (
        <ul className="card-list">
          {dishes.map((dish) => (
            <li key={dish.id}>
              <Link to={`/menu/${dish.id}`} className="menu-link dish-link">
                <strong>{dish.name}</strong>
                <span className="dish-price">{formatBaht(dish.price)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {adding && (
        <Sheet title="Add dish" onClose={close}>
          <DishForm onSubmit={handleAdd} onCancel={close} />
        </Sheet>
      )}
    </>
  );
}
