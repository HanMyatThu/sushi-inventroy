import { getUnit } from '@sushi/shared';
import { groupByCategory } from '../lib/groupByCategory.js';

function formatQuantity(value, unitId) {
  const unit = getUnit(unitId);
  return `${value} ${unit?.label ?? unitId}`;
}

export default function IngredientList({ ingredients, onSelect }) {
  if (!ingredients.length) {
    return (
      <div className="empty">
        <strong>No ingredients yet</strong>
        <p>Add the fish, rice, sauces and packaging you keep in stock.</p>
      </div>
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
              <span className="ingredient-min">Min {formatQuantity(item.minLevel, item.unit)}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  ));
}
