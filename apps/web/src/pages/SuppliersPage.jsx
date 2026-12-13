import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Sheet from '../components/Sheet.jsx';
import SupplierForm from '../components/SupplierForm.jsx';
import { api } from '../lib/api.js';
import { useAuth } from '../lib/auth.jsx';
import PageTitle from '../components/PageTitle.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Loading from '../components/Loading.jsx';

export default function SuppliersPage() {
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState(null);
  const { isOwner } = useAuth();

  useEffect(() => {
    let active = true;
    api
      .listSuppliers()
      .then((list) => active && setSuppliers(list))
      .catch((err) => active && setError(err.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const close = useCallback(() => {
    setAdding(false);
    setEditing(null);
  }, []);

  const byName = (a, b) => a.name.localeCompare(b.name);

  async function handleAdd(data) {
    const created = await api.createSupplier(data);
    setSuppliers((list) => [...list, created].sort(byName));
    close();
  }

  async function handleEdit(data) {
    const updated = await api.updateSupplier(editing.id, data);
    setSuppliers((list) => list.map((s) => (s.id === updated.id ? updated : s)).sort(byName));
    close();
  }

  async function handleDelete() {
    await api.deleteSupplier(editing.id);
    setSuppliers((list) => list.filter((s) => s.id !== editing.id));
    close();
  }

  return (
    <>
      <Link to="/more" className="back-link">
        ‹ More
      </Link>
      <div className="page-head">
        <PageTitle>Suppliers</PageTitle>
        <button type="button" className="button button-primary" onClick={() => setAdding(true)}>
          + Add
        </button>
      </div>
      {error && (
        <p className="alert" role="alert">
          Could not load suppliers: {error}
        </p>
      )}
      {loading ? (
        <Loading label="Loading suppliers…" />
      ) : suppliers.length === 0 ? (
        <EmptyState icon="📞" title="No suppliers yet">
          Add the fish market, the wholesaler and anyone else who delivers.
        </EmptyState>
      ) : (
        <ul className="card-list">
          {suppliers.map((supplier) => (
            <li key={supplier.id} className="supplier">
              <button type="button" className="supplier-main" onClick={() => setEditing(supplier)}>
                <strong>{supplier.name}</strong>
                {supplier.notes && <span className="muted">{supplier.notes}</span>}
              </button>
              {supplier.phone && (
                <a className="button button-ghost supplier-call" href={`tel:${supplier.phone.replace(/[^+0-9]/g, '')}`}>
                  Call
                </a>
              )}
            </li>
          ))}
        </ul>
      )}
      {adding && (
        <Sheet title="Add supplier" onClose={close}>
          <SupplierForm onSubmit={handleAdd} onCancel={close} />
        </Sheet>
      )}
      {editing && (
        <Sheet title={`Edit ${editing.name}`} onClose={close}>
          <SupplierForm
            key={editing.id}
            initial={editing}
            onSubmit={handleEdit}
            onDelete={isOwner ? handleDelete : undefined}
            onCancel={close}
            submitLabel="Save changes"
          />
        </Sheet>
      )}
    </>
  );
}
