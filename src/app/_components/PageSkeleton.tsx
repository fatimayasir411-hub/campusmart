// Grey placeholder for account, vendor and admin pages: a title and some rows
export default function PageSkeleton() {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="Loading">
      <div className="skeleton h-9 w-48" />
      {Array.from({ length: 6 }, (_, i) => <div key={i} className="skeleton h-14" />)}
    </div>
  );
}
