import { localToday } from '@sushi/shared';
import { downloadCsv, toCsv } from '../lib/csv.js';

// "Download CSV" for any list. `name` becomes the start of the file name,
// followed by today's date: shopping-list-2026-12-09.csv
export default function CsvButton({ name, rows, columns, label = 'CSV' }) {
  return (
    <button
      type="button"
      className="button button-ghost csv-button"
      disabled={rows.length === 0}
      onClick={() => downloadCsv(`${name}-${localToday()}.csv`, toCsv(rows, columns))}
      aria-label={`Download ${name.replace(/-/g, ' ')} as CSV`}
    >
      ⤓ {label}
    </button>
  );
}
