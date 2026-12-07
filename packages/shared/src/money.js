// Money is kept in satang (1/100 baht) as whole numbers, so sums never pick up
// floating-point noise. Only the edges (forms and labels) deal in baht.

export function bahtToSatang(baht) {
  return Math.round(baht * 100);
}

// Parses what someone typed: "120", "1,250.50", "฿99". Returns satang, null
// for an empty field, or NaN for anything that is not a sensible price.
export function parseBaht(text) {
  const cleaned = String(text ?? '')
    .replace(/[฿,\s]/g, '')
    .replace(/บาท$/, '');
  if (cleaned === '') return null;
  if (!/^\d+(\.\d{1,2})?$/.test(cleaned)) return NaN;
  return bahtToSatang(Number(cleaned));
}

const options = { style: 'currency', currency: 'THB' };
const whole = new Intl.NumberFormat('th-TH', { ...options, maximumFractionDigits: 0 });
const exact = new Intl.NumberFormat('th-TH', { ...options, minimumFractionDigits: 2, maximumFractionDigits: 2 });

// "฿1,250.50", "฿120". Whole baht show no decimals.
export function formatBaht(satang) {
  return (satang % 100 === 0 ? whole : exact).format(satang / 100);
}

// Cost of a quantity at a price per unit, rounded to the nearest satang.
export function lineCost(quantity, unitCostSatang) {
  return Math.round(quantity * unitCostSatang);
}

// Average price per unit across deliveries, weighted by quantity, so a big
// delivery counts more than a small top-up. Lines without a price are ignored.
// Returns satang, or null when no line has a price.
export function averageUnitCost(lines) {
  let quantity = 0;
  let total = 0;
  for (const line of lines) {
    if (line.unitCost === null || line.unitCost === undefined) continue;
    quantity += line.quantity;
    total += line.quantity * line.unitCost;
  }
  return quantity > 0 ? Math.round(total / quantity) : null;
}

// Compares a new price with the last one. Returns null when either is missing
// or the change is under 1% (rounding noise), otherwise { percent, up }.
export function priceChange(previous, current) {
  if (!previous || current === null || current === undefined) return null;
  const percent = Math.round(((current - previous) / previous) * 100);
  if (Math.abs(percent) < 1) return null;
  return { percent: Math.abs(percent), up: percent > 0 };
}
