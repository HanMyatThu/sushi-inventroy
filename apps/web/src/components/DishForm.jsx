import { useId, useState } from 'react';
import { parseBaht, validateMenuItem } from '@sushi/shared';
import Field, { describedBy } from './Field.jsx';

// Name and menu price of a dish. The price is typed in baht and sent in satang.
export default function DishForm({ initial, onSubmit, onCancel, onDelete, submitLabel = 'Add dish' }) {
  const id = useId();
  const [name, setName] = useState(initial?.name ?? '');
  const [price, setPrice] = useState(initial ? String(initial.price / 100) : '');
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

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
    const { value, errors: found } = validateMenuItem({ name, price: parseBaht(price) });
    setErrors(found);
    if (value) run(() => onSubmit(value));
  }

  function handleDelete() {
    if (!confirmDelete) setConfirmDelete(true);
    else run(onDelete);
  }

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      <Field id={`${id}-name`} label="Dish" error={errors.name}>
        <input
          id={`${id}-name`}
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="e.g. Salmon nigiri (2 pcs)"
          autoComplete="off"
          aria-invalid={Boolean(errors.name)}
          aria-describedby={describedBy(`${id}-name`, { error: errors.name })}
        />
      </Field>
      <Field id={`${id}-price`} label="Menu price (฿)" error={errors.price}>
        <input
          id={`${id}-price`}
          className="price-input"
          inputMode="decimal"
          value={price}
          onChange={(event) => setPrice(event.target.value)}
          placeholder="120"
          aria-invalid={Boolean(errors.price)}
          aria-describedby={describedBy(`${id}-price`, { error: errors.price })}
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
          {confirmDelete ? 'Tap again to delete' : 'Delete dish'}
        </button>
      )}
    </form>
  );
}
