import EmptyState from '../components/EmptyState.jsx';
// Placeholder for screens on the roadmap that are not built yet.
export default function ComingSoonPage({ title, message }) {
  return (
    <>
      <h1 className="page-title">{title}</h1>
      <EmptyState icon="🧭" title="Coming soon">
        {message}
      </EmptyState>
    </>
  );
}
