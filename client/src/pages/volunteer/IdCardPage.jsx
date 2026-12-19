import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ChevronLeft } from "lucide-react";
import api, { getApiError } from "../../api/client";
import useAuth from "../../auth/useAuth";
import EmptyState from "../../components/EmptyState";
import ErrorState from "../../components/ErrorState";
import IdCard from "../../components/IdCard";
import PageSeo from "../../components/PageSeo";
import PageSkeleton from "../../components/PageSkeleton";

export default function IdCardPage() {
  const { applicationId } = useParams();
  const { user } = useAuth();
  const [application, setApplication] = useState(null);
  const [profile, setProfile] = useState(null);
  const [state, setState] = useState("loading");
  const [error, setError] = useState("");
  const load = useCallback(async () => {
    setState("loading");
    setError("");
    try {
      const [response, profileResponse] = await Promise.all([
        api.get("/me/applications"),
        api.get("/me/profile"),
      ]);
      const match = response.data.applications.find(
        (item) =>
          item._id === applicationId &&
          item.status === "accepted" &&
          item.checkInCode,
      );
      if (!match) {
        setApplication(null);
        setState("empty");
        return;
      }
      setApplication(match);
      setProfile(profileResponse.data.profile);
      setState("ready");
    } catch (requestError) {
      setError(getApiError(requestError, "We couldn’t load your ID card."));
      setState("error");
    }
  }, [applicationId]);
  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className="mx-auto max-w-3xl">
      <PageSeo
        title="Event ID card"
        description="Show your CrewUp event QR code at check-in."
      />
      <nav aria-label="Breadcrumb" className="mb-5">
        <Link
          to="/app/my-events"
          className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-indigo-700 underline underline-offset-4 dark:text-indigo-300"
        >
          <ChevronLeft size={17} aria-hidden="true" />
          My events
        </Link>
      </nav>
      <h1 className="mb-5 text-3xl font-bold">Your event ID card</h1>
      {state === "loading" && <PageSkeleton label="Loading your event ID" />}
      {state === "error" && (
        <ErrorState
          title="Couldn’t load your ID card"
          message={error}
          onRetry={load}
        />
      )}
      {state === "empty" && (
        <EmptyState
          title="ID card unavailable"
          description="An ID card appears after an organizer accepts your application."
          action={
            <Link
              to="/app/my-events"
              className="inline-flex min-h-11 items-center rounded-lg bg-indigo-700 px-4 font-semibold text-white"
            >
              Back to my events
            </Link>
          }
        />
      )}
      {state === "ready" && (
        <IdCard user={{ ...user, ...profile }} application={application} />
      )}
    </div>
  );
}
