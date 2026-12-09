import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { formatBaht } from '@sushi/shared';
import BarList from '../components/BarList.jsx';
import { api } from '../lib/api.js';
import { PERIODS, periodRange, rangeLabel } from '../lib/periods.js';

// A few numbers the owner can read in a minute, for a chosen period.
export default function ReportsPage() {
  const [period, setPeriod] = useState('week');
  const range = useMemo(() => periodRange(period), [period]);
  const [report, setReport] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    setReport(null);
    setError(null);
    api
      .getReport(range)
      .then((data) => active && setReport(data))
      .catch((err) => active && setError(err.message));
    return () => {
      active = false;
    };
  }, [range]);

  return (
    <>
      <Link to="/more" className="back-link">
        ‹ More
      </Link>
      <h1 className="page-title">Reports</h1>
      <div className="segmented" role="group" aria-label="Period">
        {PERIODS.map((p) => (
          <button
            key={p.id}
            type="button"
            className="segment"
            aria-pressed={period === p.id}
            onClick={() => setPeriod(p.id)}
          >
            {p.label}
          </button>
        ))}
      </div>
      <p className="muted report-range">{rangeLabel(range)}</p>
      {error && (
        <p className="alert" role="alert">
          Could not load the report: {error}
        </p>
      )}
      {!report ? (
        !error && <p className="muted">Loading report…</p>
      ) : (
        <>
          <div className="report-stats">
            <div className="report-stat">
              <span>Spent on deliveries</span>
              <strong>{formatBaht(report.spending.total)}</strong>
              {report.spending.unpriced > 0 && (
                <small className="muted">
                  {report.spending.unpriced} {report.spending.unpriced === 1 ? 'line' : 'lines'} without a price
                </small>
              )}
            </div>
            <div className="report-stat">
              <span>Thrown away</span>
              <strong>{formatBaht(report.waste.total)}</strong>
              <small className="muted">
                {report.waste.entries} {report.waste.entries === 1 ? 'entry' : 'entries'}
              </small>
            </div>
          </div>
          <BarList
            title="Spending by supplier"
            items={report.spending.bySupplier.map((s) => ({
              key: s.supplierId ?? 'none',
              label: s.name,
              value: s.total,
            }))}
            format={formatBaht}
            empty="No priced deliveries in this period."
          />
        </>
      )}
    </>
  );
}
