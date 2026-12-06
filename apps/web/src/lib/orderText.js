import { formatQuantity } from './format.js';

// A plain message to paste into LINE, WhatsApp or SMS for one supplier.
export function orderText(group, { restaurant = 'the restaurant', date = new Date() } = {}) {
  const day = date.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
  const greeting = group.supplierName ? `Hello ${group.supplierName},` : 'Order list:';
  const lines = group.items.map((item) => `- ${item.name}: ${formatQuantity(item.suggested, item.unit)}`);
  return [greeting, '', `Order for ${restaurant} (${day}):`, ...lines, '', 'Thank you!'].join('\n');
}
