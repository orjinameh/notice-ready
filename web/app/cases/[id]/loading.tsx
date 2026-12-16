export default function Loading() {
  return (
    <main>
      <div className="route-bar" />
      <div className="skeleton" style={{ width: 120, height: 12, marginBottom: 20 }} />
      <div className="skeleton" style={{ width: 280, height: 40, marginBottom: 24 }} />
      <div className="skeleton" style={{ height: 64, marginBottom: 12 }} />
      <div className="skeleton" style={{ height: 180, marginBottom: 12 }} />
      <div className="skeleton" style={{ height: 220 }} />
    </main>
  );
}
