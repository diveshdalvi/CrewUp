import Card from "./Card";

export default function PageSkeleton({ label = "Loading page" }) {
  return (
    <div
      role="status"
      aria-label={label}
      aria-busy="true"
      className="grid gap-4"
    >
      <span className="sr-only">{label}</span>
      <Card className="grid gap-3 p-5">
        <span className="h-4 w-28 animate-pulse rounded bg-slate-200 motion-reduce:animate-none dark:bg-slate-700" />
        <span className="h-8 w-2/3 animate-pulse rounded bg-slate-200 motion-reduce:animate-none dark:bg-slate-700" />
        <span className="h-4 w-full max-w-xl animate-pulse rounded bg-slate-200 motion-reduce:animate-none dark:bg-slate-700" />
      </Card>
      <Card className="grid gap-3 p-5">
        <span className="h-5 w-40 animate-pulse rounded bg-slate-200 motion-reduce:animate-none dark:bg-slate-700" />
        <span className="h-4 w-full animate-pulse rounded bg-slate-200 motion-reduce:animate-none dark:bg-slate-700" />
        <span className="h-4 w-5/6 animate-pulse rounded bg-slate-200 motion-reduce:animate-none dark:bg-slate-700" />
      </Card>
    </div>
  );
}
