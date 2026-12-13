import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api.js';
import { useAuth } from '../lib/auth.jsx';
import { groupByDay } from '../lib/groupByDay.js';
import PageTitle from '../components/PageTitle.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Loading from '../components/Loading.jsx';

const TYPES = [
  { id: '', label: 'Everything' },
  { id: 'count', label: 'Counts' },
  { id: 'delivery', label: 'Deliveries' },
  { id: 'waste', label: 'Waste' },
  { id: 'sales', label: 'Sales' },
  { id: 'ingredient', label: 'Ingredients' },
  { id: 'supplier', label: 'Suppliers' },
  { id: 'menu', label: 'Menu' },
  { id: 'staff', label: 'Staff and sign-ins' },
];

const time = (iso) => new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

// The owner's view of who did what, newest first.
export default function ActivityPage() {
  const { isOwner } = useAuth();
  const [type, setType] = useState('');
  const [staffId, setStaffId] = useState('');
  const [people, setPeople] = useState([]);
  const [entries, setEntries] = useState(null);
  const [more, setMore] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (isOwner)
      api
        .listStaff()
        .then(setPeople)
        .catch(() => {});
  }, [isOwner]);

  useEffect(() => {
    if (!isOwner) return undefined;
    let active = true;
    setEntries(null);
    api
      .listActivity({ type, staffId })
      .then((list) => {
        if (!active) return;
        setEntries(list);
        setMore(list.length === 50);
      })
      .catch((err) => active && setError(err.message));
    return () => {
      active = false;
    };
  }, [isOwner, type, staffId]);

  async function loadMore() {
    const list = await api.listActivity({ type, staffId, before: entries.at(-1).id });
    setEntries((current) => [...current, ...list]);
    setMore(list.length === 50);
  }

  if (!isOwner) {
    return (
      <EmptyState icon="📋" title="Owners only">
        The activity log is for the owner.
      </EmptyState>
    );
  }

  return (
    <>
      <Link to="/more" className="back-link">
        ‹ More
      </Link>
      <PageTitle>Activity</PageTitle>
      <div className="activity-filters">
        <label className="field">
          <span className="field-label">What</span>
          <select value={type} onChange={(event) => setType(event.target.value)}>
            {TYPES.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span className="field-label">Who</span>
          <select value={staffId} onChange={(event) => setStaffId(event.target.value)}>
            <option value="">Everyone</option>
            {people.map((person) => (
              <option key={person.id} value={person.id}>
                {person.name}
              </option>
            ))}
          </select>
        </label>
      </div>
      {error && (
        <p className="alert" role="alert">
          {error}
        </p>
      )}
      {entries === null ? (
        !error && <Loading label="Loading…" />
      ) : entries.length === 0 ? (
        <EmptyState icon="📋" title="Nothing here yet">
          Counts, deliveries, waste and edits show up here as people make them.
        </EmptyState>
      ) : (
        <>
          {groupByDay(entries, 'at').map((group) => (
            <section key={group.day}>
              <h2 className="group-head">{group.label}</h2>
              <ul className="card-list">
                {group.items.map((entry) => (
                  <li key={entry.id} className="activity-row">
                    <time dateTime={entry.at} className="muted">
                      {time(entry.at)}
                    </time>
                    <span>
                      {entry.summary}
                      <small className="muted activity-who">{entry.staffName ?? 'Before sign-in was set up'}</small>
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
          {more && (
            <button type="button" className="button button-ghost activity-more" onClick={loadMore}>
              Show older
            </button>
          )}
        </>
      )}
    </>
  );
}
