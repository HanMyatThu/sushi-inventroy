import { Link, useLocation } from 'react-router-dom';

export default function DeliveriesPage() {
  const { state } = useLocation();
  const saved = state?.saved;

  return (
    <>
      <div className="page-head">
        <h1 className="page-title">Deliveries</h1>
        <Link to="/deliveries/new" className="button button-primary">
          + Log delivery
        </Link>
      </div>
      {saved && (
        <p className="notice" role="status">
          Delivery saved: {saved.lineCount} {saved.lineCount === 1 ? 'item' : 'items'}
          {saved.supplierName ? ` from ${saved.supplierName}` : ''}. Stock is updated.
        </p>
      )}
    </>
  );
}
