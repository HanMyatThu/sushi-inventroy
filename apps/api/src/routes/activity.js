import { Router } from 'express';
import { ACTIVITY_TYPES } from '../activity.js';

// GET /api/activity?type=waste&staffId=…&before=123&limit=50
export function activityRouter(activity) {
  const router = Router();

  router.get('/', (req, res) => {
    const { type, staffId } = req.query;
    if (type && !ACTIVITY_TYPES.includes(type)) return res.status(400).json({ error: 'Unknown activity type' });
    const asked = Number.parseInt(req.query.limit, 10);
    const before = Number.parseInt(req.query.before, 10);
    return res.json(
      activity.list({
        type: type || null,
        staffId: typeof staffId === 'string' && staffId ? staffId : null,
        before: Number.isNaN(before) ? null : before,
        limit: Number.isNaN(asked) ? 50 : Math.min(Math.max(asked, 1), 200),
      }),
    );
  });

  return router;
}
