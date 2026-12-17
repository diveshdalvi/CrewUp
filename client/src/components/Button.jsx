export default function Button({ children, variant = 'primary', className = '', ...props }) {
  const variants = {
    primary: 'bg-crewup text-white shadow-sm hover:bg-indigo-800 focus-visible:outline-crewup',
    secondary: 'border border-slate-300 bg-white text-slate-800 hover:bg-slate-50 focus-visible:outline-slate-400',
    accent: 'bg-sunrise text-slate-950 hover:bg-amber-400 focus-visible:outline-amber-500',
    danger: 'bg-red-600 text-white hover:bg-red-700 focus-visible:outline-red-600',
  }
  return (
    <button
      data-slot="button"
      className={`inline-flex min-h-11 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 ${variants[variant] || variants.primary} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}
