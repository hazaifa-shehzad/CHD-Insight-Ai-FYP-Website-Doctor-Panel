interface AuthFormSkeletonProps {
  fields?: number;
}

export function AuthFormSkeleton({ fields = 2 }: AuthFormSkeletonProps) {
  const fieldCount = Math.min(Math.max(fields, 1), 4);

  return (
    <div
      className="space-y-5"
      aria-label="Loading authentication form"
      aria-busy="true"
    >
      {Array.from({ length: fieldCount }, (_, index) => (
        <div key={index} className="space-y-2">
          <div className="h-4 w-24 animate-pulse bg-muted motion-reduce:animate-none" />
          <div className="h-11 w-full animate-pulse bg-muted motion-reduce:animate-none" />
        </div>
      ))}
      <div className="h-11 w-full animate-pulse bg-muted motion-reduce:animate-none" />
      <span className="sr-only">Loading authentication form</span>
    </div>
  );
}
