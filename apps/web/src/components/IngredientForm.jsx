import { useState } from 'react';
import { CATEGORIES, UNITS, getUnit, validateIngredient } from '@sushi/shared';

const EMPTY = { name: '', category: 'fish', unit: 'kg', minLevel: '' };

function toFormValues(ingredient) {
  if (!ingredient) return EMPTY;
  return { ...ingredient, minLevel: String(ingredient.minLevel) };
}

// Add or edit one ingredient. Checks the fields with the same rules as the
// API, and shows errors the server sends back (such as a duplicate name).
export default function IngredientForm({ initial, onSubmit, onCancel, onDelete, submitLabel = 'Add ingredient' }) {
  const [values, setValues] = useState(() => toFormValues(initial));
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState(null);
  // Deleting takes two taps, so a slip of the thumb in the kitchen does no harm.
  const [confirmDelete, setConfirmDelete] = useState(false);

  const set = (field) => (event) => setValues((current) => ({ ...current, [field]: event.target.value }));

  async function handleSubmit(event) {
    event.preventDefault();
    const minLevel = values.minLevel.trim() === '' ? 0 : Number(values.minLevel);
    const { value, errors: found } = validateIngredient({ ...values, minLevel });
    setErrors(found);
    setFormError(null);
    if (!value) return;

    setSaving(true);
    try {
      await onSubmit(value);
    } catch (err) {
      if (err.fields) setErrors(err.fields);
      else setFormError(err.message);
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    setSaving(true);
    try {
      await onDelete();
    } catch (err) {
      setFormError(err.message);
      setSaving(false);
      setConfirmDelete(false);
    }
  }

  const unit = getUnit(values.unit);

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      <label className="field">
        <span>Name</span>
        <input
          value={values.name}
          onChange={set('name')}
          placeholder="e.g. Salmon (fresh)"
          autoComplete="off"
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? 'name-error' : undefined}
        />
        {errors.name && (
          <small id="name-error" className="field-error">
            {errors.name}
          </small>
        )}
      </label>

      <div className="field-row">
        <label className="field">
          <span>Category</span>
          <select value={values.category} onChange={set('category')} aria-invalid={Boolean(errors.category)}>
            {CATEGORIES.map((category) => (
              <option key={category.id} value={category.id}>
                {category.label}
              </option>
            ))}
          </select>
          {errors.category && <small className="field-error">{errors.category}</small>}
        </label>

        <label className="field">
          <span>Unit</span>
          <select value={values.unit} onChange={set('unit')} aria-invalid={Boolean(errors.unit)}>
            {UNITS.map((u) => (
              <option key={u.id} value={u.id}>
                {u.label}
              </option>
            ))}
          </select>
          {errors.unit && <small className="field-error">{errors.unit}</small>}
        </label>
      </div>

      <label className="field">
        <span>Minimum level{unit ? ` (${unit.label})` : ''}</span>
        <input
          type="number"
          inputMode="decimal"
          min="0"
          step={unit?.step ?? 1}
          value={values.minLevel}
          onChange={set('minLevel')}
          placeholder="0"
          aria-invalid={Boolean(errors.minLevel)}
          aria-describedby="min-help"
        />
        <small id="min-help" className="field-help">
          When stock drops below this, it goes on the shopping list.
        </small>
        {errors.minLevel && <small className="field-error">{errors.minLevel}</small>}
      </label>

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
          {confirmDelete ? 'Tap again to delete' : 'Delete ingredient'}
        </button>
      )}
    </form>
  );
}
