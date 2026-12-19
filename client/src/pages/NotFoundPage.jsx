import { ArrowLeft, Search } from "lucide-react";
import { Link } from "react-router-dom";
import Button from "../components/Button";
import PageSeo from "../components/PageSeo";

export default function NotFoundPage() {
  return (
    <div className="mx-auto grid min-h-[65vh] max-w-2xl content-center justify-items-center px-4 py-16 text-center">
      <PageSeo
        title="Page not found"
        description="The page you’re looking for could not be found."
      />
      <div
        aria-hidden="true"
        className="relative mb-7 grid size-32 place-items-center rounded-[2rem] bg-indigo-50 text-crewup dark:bg-indigo-950"
      >
        <Search size={48} strokeWidth={1.5} />
        <span className="absolute -right-1 -top-1 rounded-full bg-amber-400 px-2 py-1 text-xs font-bold text-slate-950">
          404
        </span>
      </div>
      <p className="text-sm font-semibold text-crewup">Page not found</p>
      <h1 className="mt-2 text-3xl font-bold">This page isn’t here.</h1>
      <p className="mt-3 max-w-md text-slate-600 dark:text-slate-300">
        The link may be out of date, or the page may have moved.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Button onClick={() => window.history.back()} variant="secondary">
          <ArrowLeft size={16} /> Go back
        </Button>
        <Link
          to="/events"
          className="inline-flex min-h-11 items-center rounded-lg bg-crewup px-4 font-semibold text-white"
        >
          Find events
        </Link>
      </div>
    </div>
  );
}
