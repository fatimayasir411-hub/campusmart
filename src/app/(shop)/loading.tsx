// Skeleton shown while a shop page loads
export default function Loading() {
  return (
    <div className="grid-cards" aria-busy="true" aria-label="Loading">
      {Array.from({ length: 8 }, (_, i) => <div key={i} className="skeleton h-64" />)}
    </div>
  );
}
