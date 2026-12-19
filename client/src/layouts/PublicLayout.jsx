import { useState } from "react";
import { Link, Outlet } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { Drawer } from "@heroui/react";
import useAuth from "../auth/useAuth";
import { roleHome } from "../auth/paths";
import Button from "../components/Button";
import Logo from "../components/Logo";
import ThemeToggle from "../components/ThemeToggle";

const links = [
  ["/events", "Events"],
  ["/how-it-works", "How it works"],
  ["/for-organizers", "For organizers"],
  ["/faq", "FAQ"],
];

function AccountLinks({ user, onNavigate, onLogout }) {
  const profilePath =
    user.role === "organizer" ? "/org/settings" : "/app/profile";
  return (
    <>
      <Link
        to={roleHome(user.role)}
        onClick={onNavigate}
        className="flex min-h-11 items-center rounded-lg px-3 font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
      >
        My CrewUp
      </Link>
      <Link
        to={profilePath}
        onClick={onNavigate}
        className="flex min-h-11 items-center rounded-lg px-3 hover:bg-slate-100 dark:hover:bg-slate-800"
      >
        {user.role === "organizer" ? "Settings" : "Profile"}
      </Link>
      <Button
        variant="secondary"
        onPress={onLogout}
        className="w-full justify-start"
      >
        Log out
      </Button>
    </>
  );
}

export default function PublicLayout({ children }) {
  const { user, status, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const checkingSession = status === "loading";

  async function signOut() {
    setAccountOpen(false);
    setMenuOpen(false);
    await logout();
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-3 focus:text-slate-900"
      >
        Skip to content
      </a>
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-950/95">
        <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <Logo />
          <nav
            className="hidden items-center gap-6 md:flex"
            aria-label="Main navigation"
          >
            {links.map(([to, label]) => (
              <Link key={to} to={to}>
                {label}
              </Link>
            ))}
          </nav>
          <div className="hidden items-center gap-2 md:flex">
            <ThemeToggle />
            {checkingSession ? (
              <div
                role="status"
                aria-label="Checking account"
                className="h-11 w-48 rounded-lg bg-slate-100 motion-safe:animate-pulse dark:bg-slate-800"
              />
            ) : user ? (
              <div className="relative">
                <Button
                  type="button"
                  variant="secondary"
                  aria-expanded={accountOpen}
                  aria-controls="public-account-menu"
                  onPress={() => setAccountOpen((open) => !open)}
                  onKeyDown={(event) => {
                    if (event.key === "Escape") setAccountOpen(false);
                  }}
                  className="min-w-36"
                >
                  {user.name || "Account"}
                </Button>
                {accountOpen && (
                  <nav
                    id="public-account-menu"
                    aria-label="Account menu"
                    className="absolute right-0 top-full z-40 mt-2 grid w-56 gap-1 rounded-xl border border-slate-200 bg-white p-2 shadow-lg dark:border-slate-700 dark:bg-slate-900"
                  >
                    <AccountLinks
                      user={user}
                      onNavigate={() => setAccountOpen(false)}
                      onLogout={signOut}
                    />
                  </nav>
                )}
              </div>
            ) : (
              <>
                <Link className="min-h-11 content-center px-3" to="/login">
                  Log in
                </Link>
                <Link
                  className="min-h-11 content-center rounded-lg bg-crewup px-4 font-semibold text-white"
                  to="/register"
                >
                  Sign up
                </Link>
              </>
            )}
          </div>
          <div className="flex items-center gap-2 md:hidden">
            <ThemeToggle />
            <Button
              type="button"
              variant="secondary"
              isIconOnly
              aria-label="Open navigation"
              aria-expanded={menuOpen}
              onPress={() => setMenuOpen(true)}
              className="min-w-11"
            >
              <Menu size={20} aria-hidden="true" />
            </Button>
          </div>
        </div>
      </header>
      <Drawer>
        <Drawer.Backdrop isOpen={menuOpen} onOpenChange={setMenuOpen}>
          <Drawer.Content placement="left" className="w-[min(22rem,88vw)]">
            <Drawer.Dialog
              aria-labelledby="public-navigation-title"
              className="h-full bg-white p-5 dark:bg-slate-950"
            >
              <Drawer.Header className="flex items-center justify-between p-0">
                <Logo />
                <Drawer.Heading
                  id="public-navigation-title"
                  className="sr-only"
                >
                  Main navigation
                </Drawer.Heading>
                <Button
                  type="button"
                  variant="secondary"
                  isIconOnly
                  aria-label="Close navigation"
                  onPress={() => setMenuOpen(false)}
                  className="min-w-11"
                >
                  <X size={20} aria-hidden="true" />
                </Button>
              </Drawer.Header>
              <Drawer.Body className="px-0">
                <nav aria-label="Mobile navigation" className="grid gap-1">
                  {links.map(([to, label]) => (
                    <Link
                      key={to}
                      onClick={() => setMenuOpen(false)}
                      className="flex min-h-11 items-center rounded-lg px-3 font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
                      to={to}
                    >
                      {label}
                    </Link>
                  ))}
                </nav>
                <div className="mt-5 grid gap-2 border-t border-slate-200 pt-4 dark:border-slate-800">
                  {checkingSession ? (
                    <div
                      role="status"
                      aria-label="Checking account"
                      className="h-11 w-full rounded-lg bg-slate-100 motion-safe:animate-pulse dark:bg-slate-800"
                    />
                  ) : user ? (
                    <AccountLinks
                      user={user}
                      onNavigate={() => setMenuOpen(false)}
                      onLogout={signOut}
                    />
                  ) : (
                    <>
                      <Link
                        onClick={() => setMenuOpen(false)}
                        className="flex min-h-11 items-center rounded-lg px-3"
                        to="/login"
                      >
                        Log in
                      </Link>
                      <Link
                        onClick={() => setMenuOpen(false)}
                        className="flex min-h-11 items-center justify-center rounded-lg bg-crewup px-4 font-semibold text-white"
                        to="/register"
                      >
                        Sign up
                      </Link>
                    </>
                  )}
                </div>
              </Drawer.Body>
            </Drawer.Dialog>
          </Drawer.Content>
        </Drawer.Backdrop>
      </Drawer>
      <div id="main-content">{children || <Outlet />}</div>
      <footer className="border-t border-slate-200 px-4 py-8 text-sm text-slate-600 dark:border-slate-800 dark:text-slate-300">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
          <Logo />
          <nav className="flex flex-wrap gap-x-5 gap-y-2" aria-label="Footer">
            <Link to="/events">Events</Link>
            <Link to="/how-it-works">How it works</Link>
            <Link to="/for-organizers">For organizers</Link>
            <Link to="/faq">FAQ</Link>
            <Link to="/terms">Terms</Link>
            <Link to="/privacy">Privacy</Link>
            <a href="mailto:support@crewup.example">Contact</a>
          </nav>
          <p className="w-full">Made as a portfolio project.</p>
        </div>
      </footer>
    </div>
  );
}
