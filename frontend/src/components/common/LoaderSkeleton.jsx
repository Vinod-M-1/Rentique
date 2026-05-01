function LoaderSkeleton({ cards = 8 }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: cards }).map((_, index) => (
        <div key={index} className="glass-card bg-white border border-brand-200 shadow-sm animate-pulse overflow-hidden">
          <div className="h-72 bg-brand-50" />
          <div className="p-5">
            <div className="h-4 w-3/4 rounded-lg bg-brand-100" />
            <div className="mt-3 h-3 w-full rounded-lg bg-brand-50" />
            <div className="mt-2 h-3 w-2/3 rounded-lg bg-brand-50" />
            <div className="mt-5 flex items-center justify-between">
              <div className="h-6 w-20 rounded-lg bg-brand-100" />
              <div className="h-8 w-20 rounded-lg bg-brand-50" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default LoaderSkeleton;
