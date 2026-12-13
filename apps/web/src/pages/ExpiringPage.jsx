import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { EXPIRY_BUCKETS } from '@sushi/shared';
import { api } from '../lib/api.js';
import { formatQuantity } from '../lib/format.js';
import PageTitle from '../components/PageTitle.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Loading from '../components/Loading.jsx';

const dateLabel = (iso) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });

export default function ExpiringPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    api
      .listExpiring()
      .then((list) => active && setItems(list))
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
      <PageTitle>Expiring soon</PageTitle>
      {error && (
        <p className="alert" role="alert">
          Could not load: {error}
        </p>
      )}
      {loading ? (
        <Loading label="Loading…" />
      ) : items.length === 0 ? (
        <EmptyState icon="✅" title="Nothing expiring this week">
          Use-by dates come from deliveries. Add one when fresh fish arrives.
        </EmptyState>
      ) : (
        EXPIRY_BUCKETS.map((bucket) => {
          const group = items.filter((item) => item.bucket === bucket.id);
          if (!group.length) return null;
          return (
            <section key={bucket.id} className={`ingredient-group expiry-${bucket.id}`} aria-label={bucket.label}>
              <h2>{bucket.label}</h2>
              <ul className="card-list">
                {group.map((item) => (
                  <li key={`${item.deliveryId}-${item.ingredientId}`} className="waste-entry">
                    <span>
                      <strong>{item.name}</strong>
                      <small className="delivery-note">
                        {formatQuantity(item.quantity, item.unit)} delivered{' '}
                        {new Date(item.deliveredAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
                      </small>
                    </span>
                    <span className="expiry-date">{dateLabel(item.expiresOn)}</span>
                  </li>
                ))}
              </ul>
            </section>
          );
        })
      )}
    </>
  );
}
