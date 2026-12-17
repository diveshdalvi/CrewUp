export default function Card({ children, className = '' }) {
  return <section data-slot="card" className={`rounded-xl border border-slate-200 bg-white text-slate-950 shadow-sm ${className}`}>{children}</section>
}
