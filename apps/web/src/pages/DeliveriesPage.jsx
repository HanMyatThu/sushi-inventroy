import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { api } from '../lib/api.js';
import { formatQuantity } from '../lib/format.js';
import { groupByDay } from '../lib/groupByDay.js';
import PageTitle from '../components/PageTitle.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Loading from '../components/Loading.jsx';

const time = (iso) => new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
const formatUseBy = (date) =>
  new Date(`${date}T00:00:00`).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });

// One delivery in the list. Its items load the first time it is opened.
function DeliveryItem({ delivery }) {
  const [open, setOpen] = useState(false);
  const [detail, setDetail] = useState(null);
  const [error, setError] = useState(null);

  function toggle() {
    setOpen((value) => !value);
    if (!detail) {
      api
        .getDelivery(delivery.id)
        .then(setDetail)
        .catch((err) => setError(err.message));
    }
  }

  return (
    <li className="delivery">
      <button type="button" className="delivery-summary" aria-expanded={open} onClick={toggle}>
        <span>
          <strong>{delivery.supplierName ?? 'No supplier'}</strong>
          <span className="muted">
            {' · '}
            {delivery.lineCount} {delivery.lineCount === 1 ? 'item' : 'items'}
          </span>
          {delivery.note && <span className="delivery-note">{delivery.note}</span>}
        </span>
        <time dateTime={delivery.deliveredAt} className="muted">
          {time(delivery.deliveredAt)}
        </time>
      </button>
      {open && (
        <div className="delivery-detail">
          {error && <p className="field-error">{error}</p>}
          {!detail && !error && <Loading label="Loading…" />}
          {detail && (
            <ul>
              {detail.lines.map((line) => (
                <li key={line.ingredientId}>
                  <span>{line.name}</span>
                  <span>
                    {formatQuantity(line.quantity, line.unit)}
                    {line.expiresOn && <small className="muted"> · use by {formatUseBy(line.expiresOn)}</small>}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </li>
  );
}

export default function DeliveriesPage() {
  const { state } = useLocation();
  const saved = state?.saved;
  const [deliveries, setDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    api
      .listDeliveries()
      .then((list) => active && setDeliveries(list))
      .catch((err) => active && setError(err.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <div className="page-head">
        <PageTitle>Deliveries</PageTitle>
        <Link to="/deliveries/new" className="button button-primary">
          + Log delivery
        </Link>
      </div>
      {saved && (
        <p className="notice" role="status">
          Delivery saved: {saved.lineCount} {saved.lineCount === 1 ? 'item' : 'items'}
          {saved.supplierName ? ` from ${saved.supplierName}` : ''}. Stock is updated.
        </p>
      )}
      {error && (
        <p className="alert" role="alert">
          Could not load deliveries: {error}
        </p>
      )}
      {loading ? (
        <Loading label="Loading deliveries…" />
      ) : deliveries.length === 0 ? (
        <EmptyState icon="🚚" title="No deliveries yet">
          When something arrives, log it here and the stock goes up.
        </EmptyState>
      ) : (
        groupByDay(deliveries, 'deliveredAt').map((group) => (
          <section key={group.day} className="ingredient-group" aria-label={group.label}>
            <h2>{group.label}</h2>
            <ul className="card-list">
              {group.items.map((delivery) => (
                <DeliveryItem key={delivery.id} delivery={delivery} />
              ))}
            </ul>
          </section>
        ))
      )}
    </>
  );
}
