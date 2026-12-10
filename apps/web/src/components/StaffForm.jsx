import { useId, useState } from 'react';
import { ROLES, validateStaff } from '@sushi/shared';
import Field, { describedBy } from './Field.jsx';

// Add or edit a staff account. On edit the PIN is optional: empty keeps it.
export default function StaffForm({ initial, onSubmit, onCancel, submitLabel = 'Add person' }) {
  const id = useId();
  const editing = Boolean(initial);
  const [name, setName] = useState(initial?.name ?? '');
  const [role, setRole] = useState(initial?.role ?? 'staff');
  const [pin, setPin] = useState('');
  const [active, setActive] = useState(initial?.active ?? true);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState(null);

  async function handleSubmit(event) {
    event.preventDefault();
    const { value, errors: found } = validateStaff({ name, role, pin }, { pinRequired: !editing });
    setErrors(found);
    if (!value) return;
    setSaving(true);
    setFormError(null);
    try {
      await onSubmit({ ...value, active });
    } catch (err) {
      if (err.fields) setErrors(err.fields);
      else setFormError(err.message);
      setSaving(false);
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      <Field id={`${id}-name`} label="Name" error={errors.name}>
        <input
          id={`${id}-name`}
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="e.g. Noi"
          autoComplete="off"
          aria-invalid={Boolean(errors.name)}
          aria-describedby={describedBy(`${id}-name`, { error: errors.name })}
        />
      </Field>
      <Field
        id={`${id}-role`}
        label="Role"
        help="Staff count, receive and log waste and sales. Only owners change prices, delete or manage staff."
        error={errors.role}
      >
        <select
          id={`${id}-role`}
          value={role}
          onChange={(event) => setRole(event.target.value)}
          aria-describedby={describedBy(`${id}-role`, { help: true, error: errors.role })}
        >
          {ROLES.map((r) => (
            <option key={r.id} value={r.id}>
              {r.label}
            </option>
          ))}
        </select>
      </Field>
      <Field
        id={`${id}-pin`}
        label={editing ? 'New PIN (optional)' : '4-digit PIN'}
        help={editing ? 'Leave empty to keep the current PIN.' : 'Tell them their PIN in person.'}
        error={errors.pin}
      >
        <input
          id={`${id}-pin`}
          className="price-input"
          inputMode="numeric"
          autoComplete="off"
          maxLength={4}
          value={pin}
          onChange={(event) => setPin(event.target.value.replace(/\D/g, ''))}
          aria-invalid={Boolean(errors.pin)}
          aria-describedby={describedBy(`${id}-pin`, { help: true, error: errors.pin })}
        />
      </Field>
      {editing && (
        <label className="check">
          <input type="checkbox" checked={active} onChange={(event) => setActive(event.target.checked)} />
          <span>Can sign in</span>
        </label>
      )}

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
    </form>
  );
}
