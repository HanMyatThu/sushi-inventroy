import { Router } from 'express';
import { expiryBucket, isIsoDate } from '@sushi/shared';

const DAY = 24 * 60 * 60 * 1000;
const shift = (iso, days) => new Date(Date.parse(`${iso}T00:00:00Z`) + days * DAY).toISOString().slice(0, 10);

export function expiryRouter(expiry) {
  const router = Router();

  // ?today=YYYY-MM-DD comes from the device, so "today" follows the
  // restaurant's clock, not the server's. Lists items from 3 days past their
  // use-by up to a week ahead, each with its bucket.
  router.get('/', (req, res) => {
    const today = isIsoDate(req.query.today) ? req.query.today : new Date().toISOString().slice(0, 10);
    const items = expiry.between(shift(today, -3), shift(today, 7));
    res.json(items.map((item) => ({ ...item, bucket: expiryBucket(item.expiresOn, today) })));
  });

  return router;
}
