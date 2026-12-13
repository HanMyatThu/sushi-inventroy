import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { formatBaht, getArea } from '@sushi/shared';
import { api } from '../lib/api.js';
import { formatQuantity } from '../lib/format.js';
import { varianceSummary } from '../lib/varianceSummary.js';
import PageTitle from '../components/PageTitle.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Loading from '../components/Loading.jsx';

const countLabel = (count) => {
  const when = new Date(count.countedAt).toLocaleString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
  return count.area ? `${when} · ${getArea(count.area)?.label ?? count.area}` : when;
};

const signed = (value, unit) => `${value > 0 ? '+' : value < 0 ? '−' : ''}${formatQuantity(Math.abs(value), unit)}`;

// Compares each count with what the app expected after deliveries, waste and
// logged sales. Big gaps point at usage nobody logged.
export default function VariancePage() {
  const [counts, setCounts] = useState(null);
  const [countId, setCountId] = useState('');
  const [report, setReport] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    api
      .listCounts()
      .then((list) => {
        if (!active) return;
        setCounts(list);
        if (list.length) setCountId(list[0].id);
      })
      .catch((err) => active && setError(err.message));
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!countId) return undefined;
    let active = true;
    setReport(null);
    api
      .getVariance(countId)
      .then((data) => active && setReport(data))
      .catch((err) => active && setError(err.message));
    return () => {
      active = false;
    };
  }, [countId]);

  const summary = useMemo(() => report && varianceSummary(report.lines), [report]);

  return (
    <>
      <Link to="/more" className="back-link">
        ‹ More
      </Link>
      <PageTitle>Stock check</PageTitle>
      <p className="page-lead muted">
        What the shelves should hold after deliveries, waste and logged sales, against what was counted.
      </p>
      {error && (
        <p className="alert" role="alert">
          Could not load the stock check: {error}
        </p>
      )}
      {counts === null ? (
        !error && <Loading label="Loading counts…" />
      ) : counts.length === 0 ? (
        <EmptyState icon="⚖️" title="No counts yet">
          Do a <Link to="/count">stock count</Link>, log the day&apos;s sales, then count again to compare.
        </EmptyState>
      ) : (
        <>
          <label className="field">
            <span className="field-label">Count</span>
            <select value={countId} onChange={(event) => setCountId(event.target.value)}>
              {counts.map((count) => (
                <option key={count.id} value={count.id}>
                  {countLabel(count)}
                </option>
              ))}
            </select>
          </label>
          {!summary ? (
            <Loading label="Comparing…" />
          ) : summary.lines.length === 0 ? (
            <EmptyState icon="⚖️" title="Nothing to compare yet">
              This was the first count of these ingredients. The next count will be compared with it.
            </EmptyState>
          ) : (
            <>
              <div className={summary.gaps ? 'variance-total variance-gap' : 'variance-total'} role="status">
                {summary.gaps === 0 ? (
                  <strong>Everything matches within 5%</strong>
                ) : (
                  <>
                    <strong>
                      {summary.gaps} {summary.gaps === 1 ? 'gap' : 'gaps'}
                      {summary.missingCost > 0 && ` · ${formatBaht(summary.missingCost)} missing`}
                    </strong>
                    {summary.unpriced > 0 && <span className="muted"> · {summary.unpriced} without a price</span>}
                  </>
                )}
              </div>
              <ul className="card-list">
                {summary.lines.map((line) => (
                  <li key={line.ingredientId} className="variance-line">
                    <div className="variance-head">
                      <strong>{line.name}</strong>
                      <span className={line.ok ? 'variance-ok' : 'variance-off'}>
                        {line.ok ? 'OK' : signed(line.difference, line.unit)}
                      </span>
                    </div>
                    <span className="muted">
                      Expected {formatQuantity(line.expected, line.unit)} · counted{' '}
                      {formatQuantity(line.counted, line.unit)}
                      {line.sold > 0 && ` · ${formatQuantity(line.sold, line.unit)} used by sales`}
                    </span>
                    {!line.ok && line.cost !== null && line.cost < 0 && (
                      <span className="waste-cost">{formatBaht(-line.cost)} of stock unaccounted for</span>
                    )}
                  </li>
                ))}
              </ul>
              {summary.first.length > 0 && (
                <p className="muted variance-first">
                  First count for {summary.first.map((line) => line.name).join(', ')}, so nothing to compare yet.
                </p>
              )}
            </>
          )}
        </>
      )}
    </>
  );
}
