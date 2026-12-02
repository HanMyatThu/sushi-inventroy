// A number field with big − and + buttons, sized for a thumb.
export default function Stepper({ id, value, step, onChange, onStep, label, invalid }) {
  return (
    <div className="stepper">
      <button
        type="button"
        className="stepper-button"
        onClick={() => onStep(-1)}
        aria-label={`Less ${label}`}
        tabIndex={-1}
      >
        −
      </button>
      <input
        id={id}
        className="stepper-input"
        type="text"
        inputMode="decimal"
        value={value}
        placeholder="–"
        step={step}
        onChange={(event) => onChange(event.target.value)}
        onFocus={(event) => event.target.select()}
        aria-label={label}
        aria-invalid={invalid || undefined}
      />
      <button
        type="button"
        className="stepper-button"
        onClick={() => onStep(1)}
        aria-label={`More ${label}`}
        tabIndex={-1}
      >
        +
      </button>
    </div>
  );
}
