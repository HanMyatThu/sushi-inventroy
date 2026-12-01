// Placeholder for screens on the roadmap that are not built yet.
export default function ComingSoonPage({ title, message }) {
  return (
    <>
      <h1 className="page-title">{title}</h1>
      <div className="empty">
        <strong>Coming soon</strong>
        <p>{message}</p>
      </div>
    </>
  );
}
