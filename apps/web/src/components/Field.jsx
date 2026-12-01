// A labelled form field. The help and error text sit outside the <label>, so
// they are read as the field's description, not as part of its name.
export default function Field({ id, label, help, error, children }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {children}
      {help && (
        <small id={`${id}-help`} className="field-help">
          {help}
        </small>
      )}
      {error && (
        <small id={`${id}-error`} className="field-error">
          {error}
        </small>
      )}
    </div>
  );
}

// aria-describedby value for an input inside a Field.
export function describedBy(id, { help, error }) {
  return [help && `${id}-help`, error && `${id}-error`].filter(Boolean).join(' ') || undefined;
}
