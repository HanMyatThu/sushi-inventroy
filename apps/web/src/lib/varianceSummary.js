// Small gaps are scale rounding and eyeballing, not lost stock.
export const TOLERANCE = 0.05;

// Sorts a count's variance lines so the costliest gaps come first, and adds
// up what went missing. Lines with nothing to compare (first count) go last.
export function varianceSummary(lines, tolerance = TOLERANCE) {
  const compared = [];
  const first = [];
  let missingCost = 0;
  let unpriced = 0;
  for (const line of lines) {
    if (line.expected === null) {
      first.push(line);
      continue;
    }
    const ok = Math.abs(line.difference) <= Math.max(line.expected * tolerance, 1e-9);
    compared.push({ ...line, ok });
    if (!ok && line.difference < 0) {
      if (line.cost === null) unpriced += 1;
      else missingCost -= line.cost;
    }
  }
  const weight = (line) => (line.ok ? -1 : Math.abs(line.cost ?? 0) || Math.abs(line.difference) / 1e6);
  compared.sort((a, b) => weight(b) - weight(a) || a.name.localeCompare(b.name));
  return {
    lines: compared,
    first,
    missingCost,
    unpriced,
    gaps: compared.filter((line) => !line.ok).length,
  };
}
