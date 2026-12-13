// Grey placeholder rows in the shape of a list, so the page does not jump
// when the data arrives. Screen readers hear the label instead.
export default function Loading({ label = 'Loading…', rows = 4 }) {
  return (
    <div className="loading" role="status" aria-live="polite">
      <span className="visually-hidden">{label}</span>
      <ul className="card-list" aria-hidden="true">
        {Array.from({ length: rows }, (_, i) => (
          <li key={i} className="skeleton-row">
            <span className="skeleton skeleton-title" style={{ width: `${55 + ((i * 17) % 35)}%` }} />
            <span className="skeleton skeleton-line" />
          </li>
        ))}
      </ul>
    </div>
  );
}
