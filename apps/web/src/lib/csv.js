// Turns rows into CSV text. `columns` is [{ label, value: (row) => any }].
// Cells with commas, quotes or line breaks are quoted, as spreadsheets expect.
export function toCsv(rows, columns) {
  const cell = (value) => {
    const text = value === null || value === undefined ? '' : String(value);
    return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
  };
  const lines = [columns.map((c) => cell(c.label)), ...rows.map((row) => columns.map((c) => cell(c.value(row))))];
  return lines.map((line) => line.join(',')).join('\r\n');
}

// Money in a CSV stays a plain number of baht (1250.5), so a spreadsheet can add it up.
export const bahtCell = (satang) => (satang === null || satang === undefined ? '' : satang / 100);

// Saves the text as a file. The byte order mark makes Excel read Thai
// names as UTF-8 instead of garbling them.
export function downloadCsv(filename, text) {
  const blob = new Blob(['﻿', text], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
