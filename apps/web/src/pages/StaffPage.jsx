import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Sheet from '../components/Sheet.jsx';
import StaffForm from '../components/StaffForm.jsx';
import { api } from '../lib/api.js';
import { useAuth } from '../lib/auth.jsx';
import PageTitle from '../components/PageTitle.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Loading from '../components/Loading.jsx';

// The owner adds people, resets PINs and switches off anyone who left.
// Accounts are never deleted, so the activity log keeps their names.
export default function StaffPage() {
  const { isOwner, staff: me } = useAuth();
  const [people, setPeople] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState(null);

  const load = useCallback(
    () =>
      api
        .listStaff()
        .then(setPeople)
        .catch((err) => setError(err.message))
        .finally(() => setLoading(false)),
    [],
  );

  useEffect(() => {
    if (isOwner) load();
  }, [isOwner, load]);

  const close = useCallback(() => {
    setAdding(false);
    setEditing(null);
  }, []);

  async function handleAdd(data) {
    await api.createStaff(data);
    await load();
    close();
  }

  async function handleEdit(data) {
    await api.updateStaff(editing.id, data);
    await load();
    close();
  }

  if (!isOwner) {
    return (
      <EmptyState icon="🔒" title="Owners only">
        Ask the owner to add or change staff accounts.
      </EmptyState>
    );
  }

  return (
    <>
      <Link to="/more" className="back-link">
        ‹ More
      </Link>
      <div className="page-head">
        <PageTitle>Staff</PageTitle>
        <button type="button" className="button button-primary" onClick={() => setAdding(true)}>
          + Add
        </button>
      </div>
      {error && (
        <p className="alert" role="alert">
          {error}
        </p>
      )}
      {loading ? (
        <Loading label="Loading staff…" />
      ) : (
        <ul className="card-list">
          {people.map((person) => (
            <li key={person.id}>
              <button
                type="button"
                className={person.active ? 'menu-link dish-link' : 'menu-link dish-link staff-off'}
                onClick={() => setEditing(person)}
              >
                <strong>
                  {person.name}
                  {person.id === me?.id && <span className="muted"> (you)</span>}
                </strong>
                <span className={person.role === 'owner' ? 'role-badge role-owner' : 'role-badge'}>
                  {person.role === 'owner' ? 'Owner' : 'Staff'}
                </span>
                {!person.active && <span className="muted dish-meta">Switched off, cannot sign in</span>}
              </button>
            </li>
          ))}
        </ul>
      )}
      {adding && (
        <Sheet title="Add person" onClose={close}>
          <StaffForm onSubmit={handleAdd} onCancel={close} />
        </Sheet>
      )}
      {editing && (
        <Sheet title={`Edit ${editing.name}`} onClose={close}>
          <StaffForm key={editing.id} initial={editing} onSubmit={handleEdit} onCancel={close} submitLabel="Save" />
        </Sheet>
      )}
    </>
  );
}
