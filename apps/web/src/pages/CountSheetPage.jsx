import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { STORAGE_AREAS, compareByCategory, unitLabel } from '@sushi/shared';
import { api } from '../lib/api.js';
import PageTitle from '../components/PageTitle.jsx';
import Loading from '../components/Loading.jsx';

const number = new Intl.NumberFormat('en-US', { maximumFractionDigits: 3 });

// A paper sheet for counting without a phone: every ingredient by storage
// area, with an empty box to write the count in. Type it in on Count later.
export default function CountSheetPage() {
  const [ingredients, setIngredients] = useState([]);
  const [stock, setStock] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    Promise.all([api.listIngredients(), api.getStock()])
      .then(([items, levels]) => {
        if (!active) return;
        setIngredients(items);
        setStock(Object.fromEntries(levels.map((level) => [level.ingredientId, level])));
      })
      .catch((err) => active && setError(err.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const areas = useMemo(
    () =>
      STORAGE_AREAS.map((area) => ({
        ...area,
        items: ingredients.filter((item) => item.area === area.id).sort(compareByCategory),
      })).filter((area) => area.items.length),
    [ingredients],
  );
  const printedOn = new Date().toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="count-sheet">
      <Link to="/count" className="back-link no-print">
        ‹ Count
      </Link>
      <div className="page-head">
        <PageTitle>Stock count sheet</PageTitle>
        <button
          type="button"
          className="button button-primary no-print"
          onClick={() => window.print()}
          disabled={loading}
        >
          Print
        </button>
      </div>
      <p className="sheet-meta">{printedOn} · Counted by: ______________________</p>
      {error && (
        <p className="alert" role="alert">
          Could not load ingredients: {error}
        </p>
      )}
      {loading && <Loading label="Loading ingredients…" />}
      {areas.map((area) => (
        <section key={area.id} className="sheet-area">
          <h2 className="group-head">{area.label}</h2>
          <table className="report-table sheet-table">
            <thead>
              <tr>
                <th scope="col">Ingredient</th>
                <th scope="col">Unit</th>
                <th scope="col">Last</th>
                <th scope="col">Min</th>
                <th scope="col">Counted</th>
              </tr>
            </thead>
            <tbody>
              {area.items.map((item) => {
                const last = stock[item.id]?.quantity;
                return (
                  <tr key={item.id}>
                    <th scope="row">{item.name}</th>
                    <td>{unitLabel(item.unit, 2)}</td>
                    <td>{last === null || last === undefined ? '–' : number.format(last)}</td>
                    <td>{item.minLevel ? number.format(item.minLevel) : '–'}</td>
                    <td className="sheet-box" aria-label="Write the count here" />
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>
      ))}
    </div>
  );
}
