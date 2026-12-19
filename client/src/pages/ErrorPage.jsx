import { useNavigate } from "react-router-dom";
import { CircleAlert } from "lucide-react";
import Button from "../components/Button";
import PageSeo from "../components/PageSeo";

export default function ErrorPage() {
  const navigate = useNavigate();
  return (
    <div className="mx-auto grid min-h-[65vh] max-w-2xl content-center justify-items-center px-4 py-16 text-center">
      <PageSeo
        title="Something went wrong"
        description="CrewUp could not complete that request."
      />
      <span
        aria-hidden="true"
        className="grid size-20 place-items-center rounded-3xl bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-200"
      >
        <CircleAlert size={38} />
      </span>
      <p className="mt-6 text-sm font-semibold text-red-700 dark:text-red-200">
        Something went wrong
      </p>
      <h1 className="mt-2 text-3xl font-bold">We couldn’t load this page.</h1>
      <p className="mt-3 max-w-md text-slate-600 dark:text-slate-300">
        Try again, or return to event discovery.
      </p>
      <div className="mt-7 flex gap-3">
        <Button variant="secondary" onClick={() => window.location.reload()}>
          Try again
        </Button>
        <Button onClick={() => navigate("/events")}>Find events</Button>
      </div>
    </div>
  );
}
