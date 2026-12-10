import { getWasteReason } from '@sushi/shared';

export const ACTIVITY_TYPES = ['count', 'delivery', 'waste', 'ingredient', 'supplier', 'menu', 'sales', 'staff'];
const TYPE_BY_PATH = {
  counts: 'count',
  deliveries: 'delivery',
  waste: 'waste',
  ingredients: 'ingredient',
  suppliers: 'supplier',
  menu: 'menu',
  sales: 'sales',
  staff: 'staff',
};
const VERB = { POST: 'added', PUT: 'changed', DELETE: 'deleted' };
const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

// One readable line per change, e.g. "Threw away 0.4 kg Salmon (Expired)".
function describe({ type, method, sub, body, before, params }) {
  const name = body?.name ?? before?.name ?? 'an item';
  switch (type) {
    case 'count':
      return `Counted ${plural(body.lines?.length ?? body.lineCount ?? 0, 'item')}`;
    case 'delivery':
      return `Delivery from ${body.supplierName ?? 'no supplier'}: ${plural(body.lines?.length ?? 0, 'item')}`;
    case 'waste':
      if (method === 'DELETE') return `Removed waste entry: ${before?.name ?? 'unknown'}`;
      return `Threw away ${body.quantity} ${body.unit} ${body.name} (${getWasteReason(body.reason)?.label ?? body.reason})`;
    case 'sales':
      return `Logged sales for ${params.id}: ${plural(body.lines?.reduce((n, l) => n + l.quantity, 0) ?? 0, 'dish', 'dishes')}`;
    case 'menu':
      if (sub === 'recipe') return `Changed the recipe of ${before?.name ?? 'a dish'}`;
      if (method === 'DELETE') return `Deleted dish ${name}`;
      return `${method === 'POST' ? 'Added' : 'Changed'} dish ${name} (฿${(body.price / 100).toLocaleString('en-US')})`;
    case 'staff':
      if (body?.active === false) return `Switched off ${name}`;
      return `${method === 'POST' ? 'Added' : 'Changed'} ${body.role} ${name}`;
    default:
      return `${VERB[method][0].toUpperCase()}${VERB[method].slice(1)} ${type} ${name}`;
  }
}

// Records every successful change made through the API. Runs after
// authentication, so it knows who made it. `lookup` finds what a DELETE (or
// a recipe change) is about before it happens.
export function activityLogger({ activity, lookup }) {
  return (req, res, next) => {
    const method = req.method;
    if (!VERB[method]) return next();
    const [, segment, id, sub] = req.path.split('/');
    const type = TYPE_BY_PATH[segment];
    if (!type) return next();
    const before = id && lookup[type] ? lookup[type](id) : null;

    let body = null;
    const json = res.json.bind(res);
    res.json = (data) => {
      body = data;
      return json(data);
    };
    res.on('finish', () => {
      if (res.statusCode >= 300) return;
      try {
        activity.log({
          staff: req.staff,
          type,
          action: sub === 'recipe' ? 'changed' : VERB[method],
          summary: describe({ type, method, sub, body, before, params: { id } }),
          subjectId: body?.id ?? id ?? null,
        });
      } catch (err) {
        // The change itself went through; a missed log line must not break it.
        console.error('activity log failed', err);
      }
    });
    return next();
  };
}
