import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Users,
} from "lucide-react";
import api, { getApiError } from "../../api/client";
import Badge from "../../components/Badge";
import Card from "../../components/Card";
import EmptyState from "../../components/EmptyState";
import ErrorState from "../../components/ErrorState";
import PageSkeleton from "../../components/PageSkeleton";

function dayBounds(date) {
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);
  const end = new Date(date);
  end.setHours(23, 59, 59, 999);
  return [start, end];
}

export default function OverviewPage() {
  const [data, setData] = useState({ events: [], applications: [] });
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const load = useCallback(async () => {
    setStatus("loading");
    setError("");
    try {
      const { data: response } = await api.get("/events/mine");
      const events = response.events || [];
      const results = await Promise.all(
        events.map((event) =>
          api
            .get(`/events/${event._id}/applications`)
            .then((item) => ({
              event,
              applications: item.data.applications || [],
            })),
        ),
      );
      setData({
        events,
        applications: results.flatMap(({ event, applications }) =>
          applications.map((application) => ({ ...application, event })),
        ),
      });
      setStatus("ready");
    } catch (requestError) {
      setError(
        getApiError(requestError, "We couldn’t load the organizer overview."),
      );
      setStatus("error");
    }
  }, []);
  useEffect(() => {
    void Promise.resolve().then(load);
  }, [load]);

  if (status === "loading")
    return <PageSkeleton label="Loading organizer overview" />;
  if (status === "error")
    return (
      <ErrorState
        title="Couldn’t load the overview"
        message={error}
        onRetry={load}
      />
    );

  const pending = data.applications.filter(
    (application) => application.status === "applied",
  );
  const checkedToday = data.applications.filter((application) => {
    if (application.status !== "attended" || !application.checkedInAt)
      return false;
    const [start, end] = dayBounds(new Date());
    const checkedAt = new Date(application.checkedInAt);
    return checkedAt >= start && checkedAt <= end;
  }).length;
  const filled = data.events.reduce(
    (sum, event) => sum + (Number(event.filledCount) || 0),
    0,
  );
  const upcoming = data.events
    .filter((event) => new Date(event.date) >= new Date())
    .slice(0, 5);

  const stats = [
    { label: "Events", value: data.events.length, icon: CalendarDays },
    { label: "Applicants waiting", value: pending.length, icon: Clock3 },
    { label: "Spots filled", value: filled, icon: Users },
    { label: "Checked in today", value: checkedToday, icon: CheckCircle2 },
  ];
  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-bold text-crewup">Organizer workspace</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight">Overview</h1>
          <p className="mt-2 text-slate-600 dark:text-slate-300">
            A live view of your events and volunteer applications.
          </p>
        </div>
        <Link
          to="/org/events/new"
          className="inline-flex min-h-11 items-center justify-center rounded-lg bg-crewup px-4 text-sm font-semibold text-white hover:bg-indigo-800"
        >
          Create event
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map(({ label, value, icon: Icon }) => (
          <Card key={label} className="p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-slate-500 sm:text-sm dark:text-slate-400">
                {label}
              </p>
              <Icon size={18} aria-hidden="true" className="text-crewup" />
            </div>
            <p className="mt-3 text-3xl font-bold">{value}</p>
          </Card>
        ))}
      </div>
      <div className="mt-7 grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="text-lg font-bold">Upcoming events</h2>
            <Link
              to="/org/events"
              className="flex min-h-11 items-center gap-1 text-sm font-semibold text-crewup"
            >
              All events <ArrowRight size={16} />
            </Link>
          </div>
          {upcoming.length === 0 ? (
            <EmptyState
              title="No upcoming events"
              description="Create an event to start bringing a crew together."
              action={
                <Link
                  className="text-sm font-semibold text-crewup underline"
                  to="/org/events/new"
                >
                  Create an event
                </Link>
              }
            />
          ) : (
            <ul className="divide-y divide-slate-200 dark:divide-slate-700">
              {upcoming.map((event) => (
                <li
                  key={event._id}
                  className="flex flex-wrap items-center justify-between gap-3 py-4 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <h3 className="truncate font-semibold">{event.title}</h3>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                      {event.city} ·{" "}
                      {new Date(event.date).toLocaleString("en-IN", {
                        dateStyle: "medium",
                        timeStyle: "short",
                        timeZone: "Asia/Kolkata",
                      })}
                    </p>
                  </div>
                  <span className="whitespace-nowrap text-sm text-slate-600 dark:text-slate-300">
                    {event.filledCount}/{event.headcount} spots
                  </span>
                  <Link
                    to={`/org/events/${event._id}/applicants`}
                    className="sr-only focus:not-sr-only"
                  >
                    Review applicants for {event.title}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="text-lg font-bold">Needs attention</h2>
            <Badge status="applied">{pending.length} pending</Badge>
          </div>
          {pending.length === 0 ? (
            <p className="rounded-lg bg-slate-50 p-4 text-sm text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              No applications are waiting for review.
            </p>
          ) : (
            <ul className="divide-y divide-slate-200 dark:divide-slate-700">
              {pending.slice(0, 6).map((application) => (
                <li
                  key={application._id}
                  className="flex items-center justify-between gap-3 py-3 first:pt-0"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold">
                      {application.volunteerId?.name || "Volunteer"}
                    </p>
                    <p className="truncate text-sm text-slate-600 dark:text-slate-300">
                      {application.event.title}
                    </p>
                  </div>
                  <Link
                    to={`/org/events/${application.event._id}/applicants`}
                    className="flex min-h-11 shrink-0 items-center text-sm font-semibold text-crewup"
                  >
                    Review
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
