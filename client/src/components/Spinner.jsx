export default function Spinner({ label = 'Loading' }) {
  return (
    <div className="flex items-center justify-center gap-3 py-12 text-sm font-medium text-slate-600" role="status">
      <span className="size-5 animate-spin rounded-full border-2 border-slate-200 border-t-crewup" />
      <span>{label}…</span>
    </div>
  )
}
