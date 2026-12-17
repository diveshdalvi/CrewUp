import { useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import useAuth from '../auth/useAuth'

const links = [
  { to: '/organizer/events', label: 'My events', end: true },
  { to: '/organizer/events/new', label: 'Create an event' },
  { to: '/profile', label: 'My profile' },
]

function NavigationLinks({ onNavigate }) {
  return links.map((link) => (
    <NavLink
      key={link.to}
      to={link.to}
      end={link.end}
      onClick={onNavigate}
      className={({ isActive }) => `flex min-h-11 items-center rounded-lg px-3 text-sm font-semibold ${isActive ? 'bg-indigo-50 text-crewup' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950'}`}
    >
      {link.label}
    </NavLink>
  ))
}

export default function OrganizerLayout() {
  const { user, logout } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="relative z-10 flex min-h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6 md:hidden">
        <NavLink to="/organizer/events" className="text-lg font-black tracking-tight text-crewup">CrewUp<span className="text-sunrise">.</span></NavLink>
        <button aria-expanded={menuOpen} aria-controls="organizer-mobile-menu" onClick={() => setMenuOpen((open) => !open)} className="min-h-11 min-w-11 rounded-lg border border-slate-300 text-xl text-slate-700" aria-label="Toggle menu">☰</button>
        {menuOpen && <nav id="organizer-mobile-menu" className="absolute inset-x-0 top-full border-b border-slate-200 bg-white p-3 shadow-lg"><NavigationLinks onNavigate={() => setMenuOpen(false)} /><button onClick={logout} className="mt-2 min-h-11 w-full rounded-lg px-3 text-left text-sm font-semibold text-slate-600">Sign out</button></nav>}
      </header>

      <div className="mx-auto min-h-screen max-w-[1440px] md:grid md:grid-cols-[250px_minmax(0,1fr)]">
        <aside className="hidden border-r border-slate-200 bg-white md:flex md:flex-col md:p-5">
          <NavLink to="/organizer/events" className="mb-10 text-xl font-black tracking-tight text-crewup">CrewUp<span className="text-sunrise">.</span></NavLink>
          <p className="mb-3 px-3 text-xs font-bold uppercase tracking-[0.12em] text-slate-400">Workspace</p>
          <nav className="grid gap-1"><NavigationLinks /></nav>
          <div className="mt-auto border-t border-slate-200 pt-4">
            <p className="mb-3 px-3 text-sm text-slate-600">{user.name}</p>
            <button onClick={logout} className="min-h-11 w-full rounded-lg px-3 text-left text-sm font-semibold text-slate-600 hover:bg-slate-100">Sign out</button>
          </div>
        </aside>

        <div className="min-w-0">
          <div className="hidden min-h-16 items-center justify-end border-b border-slate-200 bg-white px-8 md:flex">
            <span className="text-sm font-medium text-slate-600">Welcome, {user.name}</span>
          </div>
          <main className="min-h-[calc(100vh-4rem)] px-4 py-7 sm:px-6 lg:px-10 lg:py-9"><Outlet /></main>
        </div>
      </div>
    </div>
  )
}
