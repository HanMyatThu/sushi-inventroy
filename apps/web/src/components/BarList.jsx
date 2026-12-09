// `display` on an item overrides the formatted value (e.g. mixed units).
// A horizontal bar chart as a list: label and value as text on every row, a
// thin bar for the share of the largest. Reads fine on a phone and works
// without colour (the numbers carry the meaning; the bar is a quick glance).
export default function BarList({ title, items, format, empty = 'Nothing in this period.' }) {
  const max = Math.max(0, ...items.map((item) => item.value));
  return (
    <section className="report-card" aria-label={title}>
      <h2 className="report-title">{title}</h2>
      {items.length === 0 ? (
        <p className="muted">{empty}</p>
      ) : (
        <ul className="bar-list">
          {items.map((item) => (
            <li key={item.key} className="bar-row" title={`${item.label}: ${item.display ?? format(item.value)}`}>
              <span className="bar-label">
                {item.label}
                {item.note && <small className="muted"> · {item.note}</small>}
              </span>
              <span className="bar-value">{item.display ?? format(item.value)}</span>
              <span className="bar-track" aria-hidden="true">
                <span className="bar-fill" style={{ width: max > 0 ? `${(item.value / max) * 100}%` : 0 }} />
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
