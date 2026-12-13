import { formatBaht, isLowStock } from '@sushi/shared';
import { formatQuantity } from '../lib/format.js';
import { groupByCategory } from '../lib/groupByCategory.js';
import { isStale, relativeDay } from '../lib/relativeDay.js';
import EmptyState from './EmptyState.jsx';

function StockLevel({ item, stock, value }) {
  const quantity = stock?.quantity ?? null;
  const min = `min ${formatQuantity(item.minLevel, item.unit)}`;
  if (quantity === null) {
    return (
      <span className="ingredient-stock">
        <span className="muted">Not counted</span>
        <small>{min}</small>
      </span>
    );
  }
  const low = isLowStock(item.minLevel, quantity);
  // Stock can come from deliveries alone, before the first count.
  const counted = Boolean(stock.countedAt);
  const stale = counted && isStale(stock.countedAt);
  return (
    <span className="ingredient-stock">
      <span className={low ? 'stock-low' : undefined}>
        {low && <span className="badge-low">Low</span>}
        {formatQuantity(quantity, item.unit)}
      </span>
      {value !== undefined && <small className="stock-value">{formatBaht(value)}</small>}
      <small>
        {min} ·{' '}
        {counted ? (
          <time dateTime={stock.countedAt} className={stale ? 'stale' : undefined}>
            counted {relativeDay(stock.countedAt)}
          </time>
        ) : (
          <span className="stale">not counted yet</span>
        )}
      </small>
    </span>
  );
}

// `stock` maps an ingredient id to its current stock ({ quantity, countedAt }).
// `values` maps an ingredient id to its stock value in satang, when its price is known.
export default function IngredientList({ ingredients, stock = {}, values = {}, onSelect }) {
  if (!ingredients.length) {
    return (
      <EmptyState icon="🐟" title="No ingredients yet">
        Add the fish, rice, sauces and packaging you keep in stock. Tap + Add to start.
      </EmptyState>
    );
  }

  return groupByCategory(ingredients).map(({ category, items }) => (
    <section key={category.id} className="ingredient-group" aria-labelledby={`group-${category.id}`}>
      <h2 id={`group-${category.id}`}>
        {category.label} <span className="count">{items.length}</span>
      </h2>
      <ul className="ingredient-list">
        {items.map((item) => (
          <li key={item.id}>
            <button type="button" className="ingredient" onClick={() => onSelect?.(item)}>
              <span className="ingredient-name">{item.name}</span>
              <StockLevel item={item} stock={stock[item.id]} value={values[item.id]} />
            </button>
          </li>
        ))}
      </ul>
    </section>
  ));
}
