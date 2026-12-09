import { Router } from 'express';
import { reportRange } from '@sushi/shared';

// GET /api/reports?from=2026-12-01&to=2026-12-07&offset=-420
// Dates are local calendar days, both included; offset is the device's
// getTimezoneOffset() so "today" means the restaurant's today.
export function reportsRouter(reports) {
  const router = Router();

  router.get('/', (req, res) => {
    const { value, errors } = reportRange(req.query);
    if (!value) return res.status(400).json({ error: 'Invalid period', fields: errors });
    return res.json(reports.summary(value));
  });

  return router;
}
