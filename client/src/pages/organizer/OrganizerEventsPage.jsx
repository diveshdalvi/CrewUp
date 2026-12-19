import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Pencil, Users } from "lucide-react";
import api, { getApiError } from "../../api/client";
import Badge from "../../components/Badge";
import Card from "../../components/Card";
import EmptyState from "../../components/EmptyState";
import ErrorState from "../../components/ErrorState";
import PageSkeleton from "../../components/PageSkeleton";
import { formatEventDate } from "../../components/event-date";

function EventActions({ event }) {
  return (
    <div className="flex flex-wrap gap-2">
      <Link
        to={`/org/events/${event._id}/applicants`}
        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-crewup px-3 text-sm font-semibold text-white"
      >
        <Users size={16} /> Applicants
      </Link>
      <Link
        to={`/org/events/${event._id}/edit`}
        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-slate-300 px-3 text-sm font-semibold dark:border-slate-700"
      >
        <Pencil size={16} /> Edit
      </Link>
      <Link
        to={`/org/events/${event._id}/check-in`}
        aria-label={`Check in for ${event.title}`}
        className="inline-flex min-h-11 items-center justify-center rounded-lg border border-slate-300 px-3 text-sm dark:border-slate-700"
      >
        <ArrowUpRight size={18} />
      </Link>
    </div>
  );
}

export default function OrganizerEventsPage() {
  const [events, setEvents] = useState([]);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const load = useCallback(async () => {
    setStatus("loading");
    setError("");
    try {
      const response = await api.get("/events/mine");
      setEvents(response.data.events || []);
      setStatus("ready");
    } catch (requestError) {
      setError(getApiError(requestError, "We couldn’t load your events."));
      setStatus("error");
    }
  }, []);
  useEffect(() => {
    void Promise.resolve().then(load);
  }, [load]);
  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-crewup">
            Organizer workspace
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight">Events</h1>
          <p className="mt-2 text-slate-600 dark:text-slate-300">
            Review your event details and manage each crew.
          </p>
        </div>
        <Link
          to="/org/events/new"
          className="inline-flex min-h-11 items-center justify-center rounded-lg bg-crewup px-4 text-sm font-semibold text-white hover:bg-indigo-800"
        >
          Create event
        </Link>
      </div>
      {status === "loading" && <PageSkeleton label="Loading your events" />}
      {status === "error" && (
        <ErrorState
          title="Couldn’t load your events"
          message={error}
          onRetry={load}
        />
      )}
      {status === "ready" && events.length === 0 && (
        <EmptyState
          title="Your first event starts here"
          description="Create an opportunity and invite volunteers to take part."
          action={
            <Link
              to="/org/events/new"
              className="inline-flex min-h-11 items-center rounded-lg bg-crewup px-4 font-semibold text-white"
            >
              Create an event
            </Link>
          }
        />
      )}
      {status === "ready" && events.length > 0 && (
        <>
          <div className="grid gap-3 md:hidden">
            {events.map((event) => (
              <Card key={event._id} className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="break-words text-lg font-bold">
                      {event.title}
                    </h2>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                      {event.city} · {event.venue}
                    </p>
                  </div>
                  <Badge
                    status={
                      event.filledCount < event.headcount ? "open" : "full"
                    }
                  >
                    {event.filledCount < event.headcount
                      ? "Recruiting"
                      : "Full"}
                  </Badge>
                </div>
                <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
                  {formatEventDate(event.date)}
                </p>
                <p className="mt-1 text-sm font-semibold">
                  {event.filledCount} of {event.headcount} spots filled
                </p>
                <div className="mt-4">
                  <EventActions event={event} />
                </div>
              </Card>
            ))}
          </div>
          <div className="hidden overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 md:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[740px] text-left text-sm">
                <thead className="bg-slate-100 text-xs uppercase tracking-wide text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  <tr>
                    <th scope="col" className="px-5 py-4">
                      Event
                    </th>
                    <th scope="col" className="px-5 py-4">
                      Date
                    </th>
                    <th scope="col" className="px-5 py-4">
                      Spots
                    </th>
                    <th scope="col" className="px-5 py-4">
                      Availability
                    </th>
                    <th scope="col" className="px-5 py-4">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {events.map((event) => (
                    <tr key={event._id}>
                      <td className="px-5 py-4">
                        <p className="font-bold">{event.title}</p>
                        <p className="mt-1 text-slate-600 dark:text-slate-300">
                          {event.city} · {event.venue}
                        </p>
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap">
                        {formatEventDate(event.date)}
                      </td>
                      <td className="px-5 py-4">
                        {event.filledCount} / {event.headcount}
                      </td>
                      <td className="px-5 py-4">
                        <Badge
                          status={
                            event.filledCount < event.headcount
                              ? "open"
                              : "full"
                          }
                        >
                          {event.filledCount < event.headcount
                            ? "Recruiting"
                            : "Full"}
                        </Badge>
                      </td>
                      <td className="px-5 py-4">
                        <EventActions event={event} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
