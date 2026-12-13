import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { dishCost, dishMargin, formatBaht } from '@sushi/shared';
import DishForm from '../components/DishForm.jsx';
import Sheet from '../components/Sheet.jsx';
import { api } from '../lib/api.js';
import { useAuth } from '../lib/auth.jsx';
import PageTitle from '../components/PageTitle.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Loading from '../components/Loading.jsx';

// "Food cost ฿21.90 · 24%" under the dish, or a hint when there is no recipe.
function FoodCost({ dish, costs }) {
  if (dish.recipe.length === 0) return <span className="muted dish-meta">No recipe yet</span>;
  const { cost, unpriced } = dishCost(dish.recipe, costs);
  if (unpriced === dish.recipe.length) return <span className="muted dish-meta">No ingredient prices yet</span>;
  const { percent } = dishMargin(dish.price, cost);
  return (
    <span className="muted dish-meta">
      Food cost {formatBaht(cost)}
      {percent !== null && ` · ${percent}%`}
      {unpriced > 0 && ' · some prices missing'}
    </span>
  );
}

export default function MenuPage() {
  const navigate = useNavigate();
  const [dishes, setDishes] = useState([]);
  const [costs, setCosts] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [adding, setAdding] = useState(false);
  const { isOwner } = useAuth();

  useEffect(() => {
    let active = true;
    Promise.all([api.listMenu(), api.getCosts()])
      .then(([list, costList]) => {
        if (!active) return;
        setDishes(list);
        setCosts(Object.fromEntries(costList.map((c) => [c.ingredientId, c.averageCost])));
      })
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
        <PageTitle>Menu</PageTitle>
        {isOwner && (
          <button type="button" className="button button-primary" onClick={() => setAdding(true)}>
            + Add
          </button>
        )}
      </div>
      {error && (
        <p className="alert" role="alert">
          Could not load the menu: {error}
        </p>
      )}
      {loading ? (
        <Loading label="Loading menu…" />
      ) : dishes.length === 0 ? (
        <EmptyState icon="🍱" title="No dishes yet">
          Add the dishes you sell, then what goes into each one.
        </EmptyState>
      ) : (
        <ul className="card-list">
          {dishes.map((dish) => (
            <li key={dish.id}>
              <Link to={`/menu/${dish.id}`} className="menu-link dish-link">
                <strong>{dish.name}</strong>
                <span className="dish-price">{formatBaht(dish.price)}</span>
                <FoodCost dish={dish} costs={costs} />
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
