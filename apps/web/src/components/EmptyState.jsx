import { Link } from 'react-router-dom';

// A friendly "nothing here yet": a picture, what is missing, and what to do next.
export default function EmptyState({ icon = '🍣', title, children, action }) {
  return (
    <div className="empty">
      <span className="empty-icon" aria-hidden="true">
        {icon}
      </span>
      <strong>{title}</strong>
      {children && <p>{children}</p>}
      {action && (
        <Link to={action.to} className="button button-primary empty-action">
          {action.label}
        </Link>
      )}
    </div>
  );
}
