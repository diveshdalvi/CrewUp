import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { getApiError } from "../../api/client";
import Card from "../../components/Card";
import EmptyState from "../../components/EmptyState";
import ErrorState from "../../components/ErrorState";
import PageSkeleton from "../../components/PageSkeleton";
import { formatEventDate } from "../../components/event-date";

export default function CheckInEventsPage() {
  const [events, setEvents] = useState([]);
  const [state, setState] = useState("loading");
  const [error, setError] = useState("");
  const load = useCallback(async () => {
    setState("loading");
    setError("");
    try {
      const { data } = await api.get("/events/mine");
      setEvents(data.events || []);
      setState("ready");
    } catch (requestError) {
      setError(getApiError(requestError, "We couldn’t load your events."));
      setState("error");
    }
  }, []);
  useEffect(() => {
    void Promise.resolve().then(load);
  }, [load]);
  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="text-3xl font-bold tracking-tight">Check-in</h1>
      <p className="mt-2 text-slate-600 dark:text-slate-300">
        Choose an event to open its volunteer check-in tools.
      </p>
      {state === "loading" && (
        <div className="mt-5">
          <PageSkeleton label="Loading events" />
        </div>
      )}
      {state === "error" && (
        <ErrorState
          className="mt-5"
          title="Couldn’t load your events"
          message={error}
          onRetry={load}
        />
      )}
      {state === "ready" && events.length === 0 && (
        <div className="mt-5">
          <EmptyState
            title="No events to check in"
            description="Create an event first. Accepted volunteers will appear in its check-in list."
            action={
              <Link
                to="/org/events/new"
                className="text-sm font-semibold text-crewup underline"
              >
                Create an event
              </Link>
            }
          />
        </div>
      )}
      {state === "ready" && events.length > 0 && (
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {events.map((event) => (
            <Card
              key={event._id}
              className="flex flex-wrap items-center justify-between gap-4 p-5"
            >
              <div className="min-w-0">
                <h2 className="break-words font-bold">{event.title}</h2>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                  {formatEventDate(event.date)} · {event.city}
                </p>
                <p className="mt-2 text-sm">
                  {event.filledCount} of {event.headcount} spots filled
                </p>
              </div>
              <Link
                to={`/org/events/${event._id}/check-in`}
                className="inline-flex min-h-11 items-center justify-center rounded-lg bg-crewup px-4 text-sm font-semibold text-white"
              >
                Open check-in
              </Link>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
