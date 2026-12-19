import { NavLink, Outlet } from 'react-router-dom'
import useAuth from '../auth/useAuth'
import Logo from '../components/Logo'
import ThemeToggle from '../components/ThemeToggle'

const links = [
  { to: '/events', label: 'Events', icon: '⌕' },
  { to: '/my-applications', label: 'My applications', icon: '✓' },
  { to: '/score', label: 'Score', icon: '✦' },
  { to: '/profile', label: 'Profile', icon: '◉' },
]

export default function VolunteerLayout() {
  const { user, logout } = useAuth()
  return (
    <div className="min-h-screen bg-slate-50 pb-20 md:pb-24">
      <a href="#volunteer-content" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-3">Skip to content</a>
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex min-h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Logo to="/events" />
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <span className="hidden text-sm text-slate-600 sm:inline">Hi, {user.name.split(' ')[0]}</span>
            <button onClick={logout} className="min-h-11 rounded-lg px-3 text-sm font-semibold text-slate-600 hover:bg-slate-100 hover:text-slate-950">Sign out</button>
          </div>
        </div>
      </header>

      <main id="volunteer-content" className="mx-auto min-h-[calc(100vh-4rem)] w-full max-w-6xl px-4 pb-8 pt-7 sm:px-6">
        <Outlet />
      </main>

      <nav aria-label="Volunteer navigation" className="fixed inset-x-0 bottom-0 z-20 border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
        <div className="mx-auto grid max-w-2xl grid-cols-4">
          {links.map((link) => (
            <NavLink
              key={link.to}
              end={link.to === '/events'}
              to={link.to}
              className={({ isActive }) => `flex min-h-16 flex-col items-center justify-center gap-0.5 text-xs font-semibold ${isActive ? 'text-crewup' : 'text-slate-500 hover:text-slate-900'}`}
            >
              <span className="text-xl leading-6" aria-hidden="true">{link.icon}</span>
              {link.label}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}
