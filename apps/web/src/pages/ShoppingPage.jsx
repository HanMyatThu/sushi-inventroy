import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api.js';
import { formatQuantity } from '../lib/format.js';

export default function ShoppingPage() {
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    api
      .getShoppingList()
      .then((list) => active && setGroups(list))
      .catch((err) => active && setError(err.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <Link to="/more" className="back-link">
        ‹ More
      </Link>
      <h1 className="page-title">Shopping list</h1>
      <p className="muted page-lead">Everything below its minimum, with enough to get back to twice the minimum.</p>
      {error && (
        <p className="alert" role="alert">
          Could not load the shopping list: {error}
        </p>
      )}
      {loading ? (
        <p className="muted">Loading…</p>
      ) : groups.length === 0 ? (
        <div className="empty">
          <strong>Nothing to order</strong>
          <p>Everything counted is at or above its minimum.</p>
        </div>
      ) : (
        groups.map((group) => (
          <section
            key={group.supplierId ?? 'none'}
            className="ingredient-group"
            aria-label={group.supplierName ?? 'No usual supplier'}
          >
            <h2>{group.supplierName ?? 'No usual supplier'}</h2>
            <ul className="card-list">
              {group.items.map((item) => (
                <li key={item.ingredientId} className="waste-entry">
                  <span>
                    <strong>{item.name}</strong>
                    <small className="delivery-note">
                      {formatQuantity(item.quantity, item.unit)} left · min {formatQuantity(item.minLevel, item.unit)}
                    </small>
                  </span>
                  <strong className="order-amount">{formatQuantity(item.suggested, item.unit)}</strong>
                </li>
              ))}
            </ul>
          </section>
        ))
      )}
    </>
  );
}
