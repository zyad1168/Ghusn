export default function PostSkeleton() {
  return (
    <div className="w-full bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)] p-4 sm:p-5 space-y-4 animate-pulse">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <div className="w-11 h-11 rounded-full bg-slate-200/80 shrink-0"></div>
          <div className="space-y-2 flex-1 max-w-xs">
            <div className="h-3.5 rounded-full bg-slate-200/80 w-2/3"></div>
            <div className="h-2.5 rounded-full bg-slate-200/60 w-1/3"></div>
          </div>
        </div>
        <div className="w-7 h-7 rounded-full bg-slate-200/60 shrink-0"></div>
      </div>

      <div className="space-y-2.5 pt-1">
        <div className="h-3 rounded-full bg-slate-200/70 w-full"></div>
        <div className="h-3 rounded-full bg-slate-200/70 w-11/12"></div>
        <div className="h-3 rounded-full bg-slate-200/60 w-3/4"></div>
      </div>
    </div>
  );
}

export function FeedSkeletonList({ count = 3 }: { count?: number }) {
  return (
    <div className="w-full space-y-4">
      {Array.from({ length: count }).map((_, idx) => (
        <PostSkeleton key={idx} />
      ))}
    </div>
  );
}