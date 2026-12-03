import { useId, useState } from 'react';
import { validateSupplier } from '@sushi/shared';
import Field, { describedBy } from './Field.jsx';

const EMPTY = { name: '', phone: '', notes: '' };

export default function SupplierForm({ initial, onSubmit, onCancel, onDelete, submitLabel = 'Add supplier' }) {
  const id = useId();
  const [values, setValues] = useState(() => ({ ...EMPTY, ...initial }));
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const set = (field) => (event) => setValues((current) => ({ ...current, [field]: event.target.value }));

  async function run(action) {
    setSaving(true);
    setFormError(null);
    try {
      await action();
    } catch (err) {
      if (err.fields) setErrors(err.fields);
      else setFormError(err.message);
      setSaving(false);
      setConfirmDelete(false);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    const { value, errors: found } = validateSupplier(values);
    setErrors(found);
    if (value) run(() => onSubmit(value));
  }

  function handleDelete() {
    if (!confirmDelete) setConfirmDelete(true);
    else run(onDelete);
  }

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      <Field id={`${id}-name`} label="Name" error={errors.name}>
        <input
          id={`${id}-name`}
          value={values.name}
          onChange={set('name')}
          placeholder="e.g. Ocean Fresh Seafood"
          autoComplete="off"
          aria-invalid={Boolean(errors.name)}
          aria-describedby={describedBy(`${id}-name`, { error: errors.name })}
        />
      </Field>
      <Field id={`${id}-phone`} label="Phone (optional)" error={errors.phone}>
        <input
          id={`${id}-phone`}
          type="tel"
          inputMode="tel"
          value={values.phone}
          onChange={set('phone')}
          placeholder="081 234 5678"
          aria-invalid={Boolean(errors.phone)}
          aria-describedby={describedBy(`${id}-phone`, { error: errors.phone })}
        />
      </Field>
      <Field
        id={`${id}-notes`}
        label="Notes (optional)"
        help="Delivery days, minimum order, who to ask for."
        error={errors.notes}
      >
        <textarea
          id={`${id}-notes`}
          rows={3}
          value={values.notes}
          onChange={set('notes')}
          aria-invalid={Boolean(errors.notes)}
          aria-describedby={describedBy(`${id}-notes`, { help: true, error: errors.notes })}
        />
      </Field>

      {formError && (
        <p className="alert" role="alert">
          {formError}
        </p>
      )}

      <div className="form-actions">
        <button type="button" className="button button-ghost" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="button button-primary" disabled={saving}>
          {saving ? 'Saving…' : submitLabel}
        </button>
      </div>
      {onDelete && (
        <button type="button" className="button button-danger" onClick={handleDelete} disabled={saving}>
          {confirmDelete ? 'Tap again to delete' : 'Delete supplier'}
        </button>
      )}
    </form>
  );
}
