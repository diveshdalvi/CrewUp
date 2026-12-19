import { Link, Outlet } from 'react-router-dom'
import { useState } from 'react'
import { Menu, X } from 'lucide-react'
import Logo from '../components/Logo'
import ThemeToggle from '../components/ThemeToggle'

export default function PublicLayout({ children }) {
  const [open, setOpen] = useState(false)
  return <div className="min-h-screen bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-50">
    <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-3 focus:text-slate-900">Skip to content</a>
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-950/95"><div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
      <Logo /><nav className="hidden items-center gap-6 md:flex" aria-label="Main navigation"><Link to="/events">Events</Link><a href="/#how-it-works">How it works</a><a href="/#organizers">For organizers</a><a href="/#faq">FAQ</a></nav>
      <div className="hidden items-center gap-2 md:flex"><ThemeToggle /><Link className="min-h-11 content-center px-3" to="/login">Log in</Link><Link className="min-h-11 content-center rounded-lg bg-crewup px-4 font-semibold text-white" to="/register">Sign up</Link></div>
      <div className="flex items-center gap-2 md:hidden"><ThemeToggle /><button type="button" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen(!open)} className="grid size-11 place-items-center rounded-lg border border-slate-200 dark:border-slate-700">{open ? <X /> : <Menu />}</button></div>
    </div>{open && <nav className="grid gap-1 border-t border-slate-200 p-3 md:hidden dark:border-slate-800" aria-label="Mobile navigation">{[['/events','Events'],['/#how-it-works','How it works'],['/#organizers','For organizers'],['/#faq','FAQ'],['/login','Log in'],['/register','Sign up']].map(([to,label]) => <Link key={to} onClick={() => setOpen(false)} className="flex min-h-11 items-center rounded-lg px-3" to={to}>{label}</Link>)}</nav>}</header>
    <div id="main-content">{children || <Outlet />}</div>
    <footer className="border-t border-slate-200 px-4 py-8 text-sm text-slate-600 dark:border-slate-800 dark:text-slate-300"><div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4"><Logo /><nav className="flex flex-wrap gap-x-5 gap-y-2" aria-label="Footer"><Link to="/events">Events</Link><Link to="/how-it-works">How it works</Link><Link to="/for-organizers">For organizers</Link><Link to="/faq">FAQ</Link><Link to="/terms">Terms</Link><Link to="/privacy">Privacy</Link><a href="mailto:support@crewup.example">Contact</a></nav><p className="w-full">Made as a portfolio project.</p></div></footer>
  </div>
}
