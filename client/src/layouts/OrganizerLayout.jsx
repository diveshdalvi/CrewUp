import { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import {
  CalendarDays,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Settings,
  X,
} from "lucide-react";
import { Drawer } from "@heroui/react";
import useAuth from "../auth/useAuth";
import Button from "../components/Button";
import Logo from "../components/Logo";
import ThemeToggle from "../components/ThemeToggle";

const links = [
  { to: "/org", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/org/events", label: "Events", icon: CalendarDays, end: true },
  { to: "/org/events/new", label: "Create event", icon: Plus, end: true },
  { to: "/org/check-in", label: "Check-in", icon: ClipboardList },
  { to: "/org/settings", label: "Settings", icon: Settings },
];

function NavigationLinks({ onNavigate, collapsed = false }) {
  return links.map(({ to, label, icon: Icon, end }) => (
    <NavLink
      key={label}
      to={to}
      end={end}
      onClick={onNavigate}
      title={collapsed ? label : undefined}
      aria-label={collapsed ? label : undefined}
      className={({ isActive }) =>
        `flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-semibold transition-colors ${collapsed ? "justify-center" : ""} ${isActive ? "bg-indigo-50 text-crewup dark:bg-indigo-950 dark:text-indigo-200" : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"}`
      }
    >
      <Icon size={19} aria-hidden="true" />
      {!collapsed && <span>{label}</span>}
      {collapsed && <span className="sr-only">{label}</span>}
    </NavLink>
  ));
}

export default function OrganizerLayout() {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  return (
    <div className="min-h-screen bg-slate-50 text-slate-950 dark:bg-slate-950 dark:text-slate-50">
      <a
        href="#organizer-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-3"
      >
        Skip to content
      </a>
      <header className="sticky top-0 z-30 flex min-h-16 items-center justify-between border-b border-slate-200 bg-white px-4 dark:border-slate-800 dark:bg-slate-900 md:hidden">
        <Logo to="/org" />
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Button
            type="button"
            variant="secondary"
            isIconOnly
            aria-label="Open organizer navigation"
            onPress={() => setMenuOpen(true)}
            className="min-w-11"
          >
            <Menu size={20} aria-hidden="true" />
          </Button>
        </div>
      </header>
      <Drawer>
        <Drawer.Backdrop isOpen={menuOpen} onOpenChange={setMenuOpen}>
          <Drawer.Content placement="left" className="w-[min(22rem,88vw)]">
            <Drawer.Dialog
              aria-labelledby="organizer-navigation-title"
              className="h-full bg-white p-5 dark:bg-slate-950"
            >
              <Drawer.Header className="flex items-center justify-between p-0">
                <Logo to="/org" />
                <Drawer.Heading
                  id="organizer-navigation-title"
                  className="sr-only"
                >
                  Organizer navigation
                </Drawer.Heading>
                <Button
                  type="button"
                  variant="secondary"
                  isIconOnly
                  aria-label="Close organizer navigation"
                  onPress={() => setMenuOpen(false)}
                  className="min-w-11"
                >
                  <X size={20} aria-hidden="true" />
                </Button>
              </Drawer.Header>
              <Drawer.Body className="px-0">
                <p className="mb-3 mt-5 px-3 text-xs font-bold uppercase tracking-wider text-slate-500">
                  Workspace
                </p>
                <nav aria-label="Organizer navigation" className="grid gap-1">
                  <NavigationLinks onNavigate={() => setMenuOpen(false)} />
                </nav>
                <Button
                  variant="secondary"
                  onPress={logout}
                  className="mt-5 w-full"
                >
                  Sign out
                </Button>
              </Drawer.Body>
            </Drawer.Dialog>
          </Drawer.Content>
        </Drawer.Backdrop>
      </Drawer>
      <div
        className={`mx-auto min-h-screen max-w-[1600px] ${sidebarCollapsed ? "md:grid md:grid-cols-[72px_minmax(0,1fr)]" : "md:grid md:grid-cols-[248px_minmax(0,1fr)]"}`}
      >
        <aside
          className={`sticky top-0 hidden h-screen border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 md:flex md:flex-col ${sidebarCollapsed ? "p-3" : "p-5"}`}
        >
          <Logo
            to="/org"
            className={`${sidebarCollapsed ? "mb-9 justify-center gap-0 [&>span]:sr-only" : "mb-9"}`}
          />
          {!sidebarCollapsed && (
            <p className="mb-3 px-3 text-xs font-bold uppercase tracking-wider text-slate-400">
              Workspace
            </p>
          )}
          <nav aria-label="Organizer navigation" className="grid gap-1">
            <NavigationLinks collapsed={sidebarCollapsed} />
          </nav>
          <div
            className={`mt-auto border-t border-slate-200 pt-4 dark:border-slate-800 ${sidebarCollapsed ? "grid justify-items-center" : ""}`}
          >
            {!sidebarCollapsed && (
              <p className="truncate px-3 text-sm font-semibold">
                {user?.name}
              </p>
            )}
            <Button
              variant="secondary"
              onPress={logout}
              aria-label={sidebarCollapsed ? "Sign out" : undefined}
              className={`mt-2 ${sidebarCollapsed ? "w-11 overflow-hidden px-0 text-[0px]" : "w-full justify-start"}`}
            >
              {sidebarCollapsed ? (
                <LogOut size={18} aria-hidden="true" />
              ) : (
                "Sign out"
              )}
            </Button>
          </div>
        </aside>
        <div className="min-w-0">
          <div className="hidden min-h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white px-6 dark:border-slate-800 dark:bg-slate-900 md:flex lg:px-8">
            <Button
              type="button"
              variant="secondary"
              isIconOnly
              aria-label={
                sidebarCollapsed
                  ? "Expand organizer sidebar"
                  : "Collapse organizer sidebar"
              }
              title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              onPress={() => setSidebarCollapsed((collapsed) => !collapsed)}
            >
              <span aria-hidden="true">
                {sidebarCollapsed ? (
                  <PanelLeftOpen size={19} />
                ) : (
                  <PanelLeftClose size={19} />
                )}
              </span>
            </Button>
            <div className="flex items-center gap-4">
              <ThemeToggle />
              <span className="max-w-64 truncate text-sm text-slate-600 dark:text-slate-300">
                {user?.name}
              </span>
            </div>
          </div>
          <main
            id="organizer-content"
            className="min-h-[calc(100vh-4rem)] px-4 py-7 sm:px-6 lg:px-10 lg:py-9"
          >
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}
