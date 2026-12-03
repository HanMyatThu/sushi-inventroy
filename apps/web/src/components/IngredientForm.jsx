import { useId, useState } from 'react';
import { CATEGORIES, STORAGE_AREAS, UNITS, defaultAreaFor, getUnit, validateIngredient } from '@sushi/shared';
import Field, { describedBy } from './Field.jsx';

const MIN_HELP = 'When stock drops below this, it goes on the shopping list.';

const EMPTY = { name: '', category: 'fish', unit: 'kg', area: defaultAreaFor('fish'), supplierId: '', minLevel: '' };

function toFormValues(ingredient) {
  if (!ingredient) return EMPTY;
  return { ...ingredient, supplierId: ingredient.supplierId ?? '', minLevel: String(ingredient.minLevel) };
}

// Add or edit one ingredient. Checks the fields with the same rules as the
// API, and shows errors the server sends back (such as a duplicate name).
export default function IngredientForm({
  initial,
  suppliers = [],
  onSubmit,
  onCancel,
  onDelete,
  submitLabel = 'Add ingredient',
}) {
  const id = useId();
  const [values, setValues] = useState(() => toFormValues(initial));
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState(null);
  // Deleting takes two taps, so a slip of the thumb in the kitchen does no harm.
  const [confirmDelete, setConfirmDelete] = useState(false);

  // Until someone picks an area by hand, it follows the category (fish → fridge).
  const [areaTouched, setAreaTouched] = useState(Boolean(initial));

  const set = (field) => (event) => {
    const { value } = event.target;
    if (field === 'area') setAreaTouched(true);
    setValues((current) => {
      const next = { ...current, [field]: value };
      if (field === 'category' && !areaTouched) next.area = defaultAreaFor(value);
      return next;
    });
  };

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
      <Field id={`${id}-name`} label="Name" error={errors.name}>
        <input
          id={`${id}-name`}
          value={values.name}
          onChange={set('name')}
          placeholder="e.g. Salmon (fresh)"
          autoComplete="off"
          aria-invalid={Boolean(errors.name)}
          aria-describedby={describedBy(`${id}-name`, { error: errors.name })}
        />
      </Field>

      <div className="field-row">
        <Field id={`${id}-category`} label="Category" error={errors.category}>
          <select
            id={`${id}-category`}
            value={values.category}
            onChange={set('category')}
            aria-invalid={Boolean(errors.category)}
            aria-describedby={describedBy(`${id}-category`, { error: errors.category })}
          >
            {CATEGORIES.map((category) => (
              <option key={category.id} value={category.id}>
                {category.label}
              </option>
            ))}
          </select>
        </Field>

        <Field id={`${id}-unit`} label="Unit" error={errors.unit}>
          <select
            id={`${id}-unit`}
            value={values.unit}
            onChange={set('unit')}
            aria-invalid={Boolean(errors.unit)}
            aria-describedby={describedBy(`${id}-unit`, { error: errors.unit })}
          >
            {UNITS.map((u) => (
              <option key={u.id} value={u.id}>
                {u.label}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <Field id={`${id}-area`} label="Kept in" error={errors.area}>
        <select
          id={`${id}-area`}
          value={values.area}
          onChange={set('area')}
          aria-invalid={Boolean(errors.area)}
          aria-describedby={describedBy(`${id}-area`, { error: errors.area })}
        >
          {STORAGE_AREAS.map((area) => (
            <option key={area.id} value={area.id}>
              {area.label}
            </option>
          ))}
        </select>
      </Field>

      {suppliers.length > 0 && (
        <Field id={`${id}-supplier`} label="Usual supplier" error={errors.supplierId}>
          <select
            id={`${id}-supplier`}
            value={values.supplierId}
            onChange={set('supplierId')}
            aria-invalid={Boolean(errors.supplierId)}
            aria-describedby={describedBy(`${id}-supplier`, { error: errors.supplierId })}
          >
            <option value="">None</option>
            {suppliers.map((supplier) => (
              <option key={supplier.id} value={supplier.id}>
                {supplier.name}
              </option>
            ))}
          </select>
        </Field>
      )}

      <Field
        id={`${id}-min`}
        label={`Minimum level${unit ? ` (${unit.label})` : ''}`}
        help={MIN_HELP}
        error={errors.minLevel}
      >
        <input
          id={`${id}-min`}
          type="number"
          inputMode="decimal"
          min="0"
          step={unit?.step ?? 1}
          value={values.minLevel}
          onChange={set('minLevel')}
          placeholder="0"
          aria-invalid={Boolean(errors.minLevel)}
          aria-describedby={describedBy(`${id}-min`, { help: MIN_HELP, error: errors.minLevel })}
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
          {confirmDelete ? 'Tap again to delete' : 'Delete ingredient'}
        </button>
      )}
    </form>
  );
}
