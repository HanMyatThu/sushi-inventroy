import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { formatBaht, getWasteReason } from '@sushi/shared';
import BarList from '../components/BarList.jsx';
import CsvButton from '../components/CsvButton.jsx';
import { api } from '../lib/api.js';
import { bahtCell } from '../lib/csv.js';
import { formatQuantity } from '../lib/format.js';
import { PERIODS, periodRange, rangeLabel } from '../lib/periods.js';
import PageTitle from '../components/PageTitle.jsx';
import Loading from '../components/Loading.jsx';

const entries = (n) => `${n} ${n === 1 ? 'entry' : 'entries'}`;

// Waste charts in baht when prices are known; before any delivery has a
// price, by how often (reasons) and how much (ingredients) instead.
function WasteCharts({ waste }) {
  const priced = waste.total > 0;
  return (
    <>
      <BarList
        title="Waste by reason"
        items={waste.byReason.map((r) => ({
          key: r.reason,
          label: getWasteReason(r.reason)?.label ?? r.reason,
          value: priced ? r.cost : r.entries,
          note: priced ? entries(r.entries) : undefined,
          display: priced && r.cost === 0 ? 'no price' : undefined,
        }))}
        format={priced ? formatBaht : entries}
        empty="Nothing thrown away in this period."
        csv={{
          name: 'waste-by-reason',
          rows: waste.byReason,
          columns: [
            { label: 'Reason', value: (r) => getWasteReason(r.reason)?.label ?? r.reason },
            { label: 'Entries', value: (r) => r.entries },
            { label: 'Cost (THB)', value: (r) => bahtCell(r.cost) },
          ],
        }}
      />
      <BarList
        title="Waste by ingredient"
        items={waste.byIngredient.slice(0, 8).map((i) => ({
          key: i.ingredientId,
          label: i.name,
          value: priced ? i.cost : i.quantity,
          note: priced ? formatQuantity(i.quantity, i.unit) : undefined,
          display: !priced ? formatQuantity(i.quantity, i.unit) : i.cost === 0 ? 'no price' : undefined,
        }))}
        format={formatBaht}
        empty="Nothing thrown away in this period."
        csv={{
          name: 'waste-by-ingredient',
          rows: waste.byIngredient,
          columns: [
            { label: 'Ingredient', value: (i) => i.name },
            { label: 'Quantity', value: (i) => i.quantity },
            { label: 'Unit', value: (i) => i.unit },
            { label: 'Cost (THB)', value: (i) => bahtCell(i.cost) },
          ],
        }}
      />
    </>
  );
}

// Units differ (kg of rice, pieces of nori), so this is a table, not a chart.
function UsageTable({ usage }) {
  const [all, setAll] = useState(false);
  const rows = all ? usage : usage.slice(0, 10);
  return (
    <section className="report-card" aria-label="Most used ingredients">
      <div className="report-head">
        <h2 className="report-title">Most used ingredients</h2>
        <CsvButton
          name="ingredient-usage"
          rows={usage}
          columns={[
            { label: 'Ingredient', value: (r) => r.name },
            { label: 'Used by sales', value: (r) => r.sold },
            { label: 'Wasted', value: (r) => r.wasted },
            { label: 'Unit', value: (r) => r.unit },
            { label: 'Value (THB)', value: (r) => bahtCell(r.value) },
          ]}
        />
      </div>
      {usage.length === 0 ? (
        <p className="muted">Log end of day sales to see what gets used.</p>
      ) : (
        <>
          <table className="report-table">
            <thead>
              <tr>
                <th scope="col">Ingredient</th>
                <th scope="col">Sold</th>
                <th scope="col">Wasted</th>
                <th scope="col">Value</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.ingredientId}>
                  <th scope="row">{row.name}</th>
                  <td>{row.sold ? formatQuantity(row.sold, row.unit) : '–'}</td>
                  <td>{row.wasted ? formatQuantity(row.wasted, row.unit) : '–'}</td>
                  <td>{row.value === null ? '–' : formatBaht(row.value)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {usage.length > 10 && (
            <button type="button" className="link-button" onClick={() => setAll(!all)}>
              {all ? 'Show top 10' : `Show all ${usage.length}`}
            </button>
          )}
        </>
      )}
    </section>
  );
}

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
      <PageTitle>Reports</PageTitle>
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
        !error && <Loading label="Loading report…" />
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
            csv={{
              name: 'spending-by-supplier',
              rows: report.spending.bySupplier,
              columns: [
                { label: 'Supplier', value: (r) => r.name },
                { label: 'Spent (THB)', value: (r) => bahtCell(r.total) },
              ],
            }}
          />
          <WasteCharts waste={report.waste} />
          <UsageTable usage={report.usage} />
        </>
      )}
    </>
  );
}
