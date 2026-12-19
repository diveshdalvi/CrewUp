import { Link, Outlet } from "react-router-dom";
import Logo from "../components/Logo";
import ThemeToggle from "../components/ThemeToggle";

export default function AuthLayout({ children }) {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <a
        href="#auth-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:bg-white focus:p-3"
      >
        Skip to content
      </a>
      <header className="flex min-h-16 items-center justify-between border-b border-slate-200 bg-white px-4 dark:border-slate-800 dark:bg-slate-900">
        <Logo />
        <ThemeToggle />
      </header>
      <main
        id="auth-content"
        className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-6xl items-center gap-8 px-4 py-8 md:grid-cols-2 md:px-8"
      >
        <section className="hidden rounded-2xl bg-indigo-700 p-10 text-white md:block">
          <p className="text-sm font-semibold text-indigo-100">
            Work the events you love.
          </p>
          <h1 className="mt-4 text-4xl font-bold">
            Build a record organizers trust.
          </h1>
          <ul className="mt-8 grid gap-4 text-indigo-50">
            <li>Clear roles and event details</li>
            <li>QR check-in for accepted volunteers</li>
            <li>A score that explains every change</li>
          </ul>
        </section>
        <div className="min-w-0">{children || <Outlet />}</div>
        <p className="text-center text-sm text-slate-500 md:col-span-2">
          By continuing, you agree to CrewUp’s{" "}
          <Link className="underline" to="/terms">
            Terms
          </Link>{" "}
          and{" "}
          <Link className="underline" to="/privacy">
            Privacy policy
          </Link>
          .
        </p>
      </main>
    </div>
  );
}
