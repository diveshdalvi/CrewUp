export default function Input({ id, label, error, className = '', ...props }) {
  return (
    <div className="grid gap-1.5 text-left">
      <label htmlFor={id} className="text-sm font-semibold text-slate-700">{label}</label>
      <input
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`min-h-11 w-full rounded-lg border bg-white px-3 text-base text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-crewup focus:ring-2 focus:ring-indigo-100 ${error ? 'border-red-500' : 'border-slate-300'} ${className}`}
        {...props}
      />
      {error && <p id={`${id}-error`} className="text-sm text-red-700">{error}</p>}
    </div>
  )
}
