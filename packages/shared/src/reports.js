import { isIsoDate } from './dates.js';

const DAY = 24 * 60 * 60 * 1000;
export const MAX_REPORT_DAYS = 366;

// Reports are asked for in local calendar days ("1 Dec to 7 Dec"), but times
// are stored in UTC. `offset` is the device's Date#getTimezoneOffset() in
// minutes (Bangkok is -420). Returns the UTC instants [start, end) or errors.
export function reportRange({ from, to, offset = 0 } = {}) {
  const errors = {};
  const minutes = Number(offset);
  if (!isIsoDate(from)) errors.from = 'Use a start date like 2026-12-01.';
  if (!isIsoDate(to)) errors.to = 'Use an end date like 2026-12-07.';
  if (!Number.isInteger(minutes) || Math.abs(minutes) > 14 * 60) errors.offset = 'Unknown time zone offset.';
  if (Object.keys(errors).length) return { value: null, errors };
  const start = Date.parse(`${from}T00:00:00Z`) + minutes * 60000;
  const end = Date.parse(`${to}T00:00:00Z`) + DAY + minutes * 60000;
  if (end <= start) return { value: null, errors: { to: 'The end date is before the start date.' } };
  if ((end - start) / DAY > MAX_REPORT_DAYS) return { value: null, errors: { to: 'Pick a year or less.' } };
  return {
    value: { from, to, offset: minutes, start: new Date(start).toISOString(), end: new Date(end).toISOString() },
    errors,
  };
}

// Local calendar day of a UTC timestamp, as YYYY-MM-DD.
export function localDay(iso, offset = 0) {
  return new Date(Date.parse(iso) - offset * 60000).toISOString().slice(0, 10);
}

// Monday of the week a local day falls in, as YYYY-MM-DD. Weeks start on
// Monday, as the restaurant plans them.
export function weekOf(day) {
  const date = new Date(`${day}T00:00:00Z`);
  const back = (date.getUTCDay() + 6) % 7;
  return new Date(date.getTime() - back * DAY).toISOString().slice(0, 10);
}
