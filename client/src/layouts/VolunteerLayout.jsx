import { useCallback, useEffect, useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import {
  CalendarDays,
  CircleUserRound,
  ClipboardList,
  Settings,
  ShieldCheck,
  Sparkles,
  UserRound,
} from "lucide-react";
import useAuth from "../auth/useAuth";
import api from "../api/client";
import Avatar from "../components/Avatar";
import Logo from "../components/Logo";
import ThemeToggle from "../components/ThemeToggle";

const links = [
  { to: "/app/events", label: "Events", Icon: CalendarDays, end: true },
  { to: "/app/my-events", label: "My events", Icon: ClipboardList },
  { to: "/app/score", label: "Score", Icon: ShieldCheck },
  { to: "/app/profile", label: "Profile", Icon: UserRound },
];

function NavigationLinks({ onNavigate }) {
  return links.map(({ to, label, Icon, end }) => (
    <NavLink
      key={to}
      to={to}
      end={end}
      onClick={onNavigate}
      className={({ isActive }) =>
        `flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-semibold transition-colors ${isActive ? "bg-indigo-50 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-200" : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"}`
      }
    >
      {({ isActive }) => (
        <>
          <Icon size={19} aria-hidden="true" />
          <span>{label}</span>
          {isActive && <span className="sr-only">Current page</span>}
        </>
      )}
    </NavLink>
  ));
}

export default function VolunteerLayout() {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [completion, setCompletion] = useState(null);
  const [missingFields, setMissingFields] = useState([]);
  const loadCompletion = useCallback(async () => {
    try {
      const response = await api.get("/me/profile");
      setCompletion(response.data.profileCompletion);
      setMissingFields(response.data.missingFields || []);
    } catch {
      setCompletion(null);
    }
  }, []);
  useEffect(() => {
    void loadCompletion();
  }, [loadCompletion]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-950 dark:bg-slate-950 dark:text-slate-50">
      <a
        href="#volunteer-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-3"
      >
        Skip to content
      </a>
      <div className="mx-auto min-h-screen max-w-[1440px] md:grid md:grid-cols-[240px_minmax(0,1fr)]">
        <aside className="hidden border-r border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 md:flex md:flex-col">
          <Logo to="/app/events" className="mb-9" />
          <p className="mb-3 px-3 text-xs font-bold uppercase tracking-wider text-slate-500">
            Volunteer
          </p>
          <nav aria-label="Volunteer navigation" className="grid gap-1">
            <NavigationLinks />
          </nav>
          <div className="mt-auto border-t border-slate-200 pt-4 dark:border-slate-800">
            <NavLink
              to="/app/settings"
              className="flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-semibold text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <Settings size={19} aria-hidden="true" />
              Settings
            </NavLink>
            <button
              onClick={logout}
              className="mt-1 min-h-11 w-full rounded-lg px-3 text-left text-sm font-semibold text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Log out
            </button>
          </div>
        </aside>
        <div className="min-w-0">
          <header className="sticky top-0 z-20 flex min-h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur dark:border-slate-800 dark:bg-slate-900/95 sm:px-6">
            <div className="md:hidden">
              <Logo to="/app/events" />
            </div>
            <p className="hidden text-sm font-semibold text-slate-600 dark:text-slate-300 md:block">
              Your volunteer space
            </p>
            <div className="flex items-center gap-2 sm:gap-3">
              <ThemeToggle />
              <span className="hidden max-w-40 truncate text-sm text-slate-600 dark:text-slate-300 sm:block">
                Hi, {user?.name?.split(" ")[0]}
              </span>
              <div className="relative">
                <button
                  type="button"
                  aria-label="Open account menu"
                  aria-expanded={menuOpen}
                  aria-controls="volunteer-account-menu"
                  onClick={() => setMenuOpen((open) => !open)}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full p-1 pr-2 hover:bg-slate-100 focus-visible:outline-2 dark:hover:bg-slate-800"
                >
                  <Avatar name={user?.name} size="sm" />
                  <span className="hidden text-sm font-semibold sm:inline">
                    Account
                  </span>
                </button>
                {menuOpen && (
                  <div
                    id="volunteer-account-menu"
                    className="absolute right-0 top-full mt-2 w-56 rounded-xl border border-slate-200 bg-white p-2 shadow-lg dark:border-slate-700 dark:bg-slate-900"
                  >
                    <p className="truncate px-3 py-2 text-sm font-semibold">
                      {user?.name}
                    </p>
                    <NavLink
                      onClick={() => setMenuOpen(false)}
                      to="/app/profile"
                      className="flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      <CircleUserRound size={17} aria-hidden="true" />
                      Profile
                    </NavLink>
                    <NavLink
                      onClick={() => setMenuOpen(false)}
                      to="/app/settings"
                      className="flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      <Settings size={17} aria-hidden="true" />
                      Settings
                    </NavLink>
                    <button
                      onClick={logout}
                      className="min-h-11 w-full rounded-lg px-3 text-left text-sm hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      Log out
                    </button>
                  </div>
                )}
              </div>
            </div>
          </header>
          {completion !== null && completion < 100 && (
            <div className="border-b border-amber-200 bg-amber-50 px-4 py-2 dark:border-amber-900 dark:bg-amber-950">
              <p className="mx-auto flex max-w-6xl items-center gap-2 text-sm text-amber-950 dark:text-amber-100">
                <Sparkles size={16} aria-hidden="true" />
                Your profile is {completion}% complete.{" "}
                <NavLink
                  to="/app/profile"
                  className="font-semibold underline underline-offset-2"
                >
                  Add{" "}
                  {missingFields.length
                    ? missingFields
                        .map((field) =>
                          field.replace(/([A-Z])/g, " $1").toLowerCase(),
                        )
                        .join(", ")
                    : "details"}
                </NavLink>{" "}
                to apply.
              </p>
            </div>
          )}
          <main
            id="volunteer-content"
            className="min-h-[calc(100vh-4rem)] px-4 pb-28 pt-6 sm:px-6 sm:pt-8 md:pb-8 lg:px-10"
          >
            <Outlet />
          </main>
        </div>
      </div>
      <nav
        aria-label="Volunteer navigation"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur dark:border-slate-800 dark:bg-slate-900/95 md:hidden"
      >
        <div className="mx-auto grid max-w-xl grid-cols-4">
          {links.map(({ to, label, Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex min-h-16 flex-col items-center justify-center gap-1 text-xs font-semibold ${isActive ? "text-indigo-800 dark:text-indigo-300" : "text-slate-500"}`
              }
            >
              <Icon size={19} aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
