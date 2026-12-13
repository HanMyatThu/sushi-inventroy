import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import CsvButton from '../components/CsvButton.jsx';
import { api } from '../lib/api.js';
import { formatQuantity } from '../lib/format.js';
import { orderText } from '../lib/orderText.js';
import PageTitle from '../components/PageTitle.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Loading from '../components/Loading.jsx';

const SHOPPING_COLUMNS = [
  { label: 'Supplier', value: (r) => r.supplier ?? 'No supplier' },
  { label: 'Ingredient', value: (r) => r.name },
  { label: 'In stock', value: (r) => r.quantity },
  { label: 'Minimum', value: (r) => r.minLevel },
  { label: 'Order', value: (r) => r.suggested },
  { label: 'Unit', value: (r) => r.unit },
];

export default function ShoppingPage() {
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(null);

  async function copy(group) {
    const text = orderText(group);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(group.supplierId ?? 'none');
    } catch {
      // Clipboard can be blocked (older phones, http). Fall back to the share sheet or a prompt-free alert.
      if (navigator.share) await navigator.share({ text }).catch(() => {});
      else setError('Could not copy. Select the list and copy it by hand.');
    }
  }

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
      <div className="page-head">
        <PageTitle>Shopping list</PageTitle>
        <CsvButton
          name="shopping-list"
          rows={groups.flatMap((group) => group.items.map((item) => ({ ...item, supplier: group.supplierName })))}
          columns={SHOPPING_COLUMNS}
        />
      </div>
      <p className="muted page-lead">Everything below its minimum, with enough to get back to twice the minimum.</p>
      {error && (
        <p className="alert" role="alert">
          Could not load the shopping list: {error}
        </p>
      )}
      {loading ? (
        <Loading label="Loading…" />
      ) : groups.length === 0 ? (
        <EmptyState icon="✅" title="Nothing to order">
          Everything counted is at or above its minimum.
        </EmptyState>
      ) : (
        groups.map((group) => (
          <section
            key={group.supplierId ?? 'none'}
            className="ingredient-group"
            aria-label={group.supplierName ?? 'No usual supplier'}
          >
            <div className="group-head">
              <h2>{group.supplierName ?? 'No usual supplier'}</h2>
              <span className="group-actions">
                <button type="button" className="link-button" onClick={() => copy(group)}>
                  {copied === (group.supplierId ?? 'none') ? 'Copied ✓' : 'Copy order'}
                </button>
                {group.phone && (
                  <a className="link-button" href={`tel:${group.phone.replace(/[^+0-9]/g, '')}`}>
                    Call
                  </a>
                )}
              </span>
            </div>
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
