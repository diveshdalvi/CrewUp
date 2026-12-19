import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarDays, MapPin } from "lucide-react";
import { Tabs } from "@heroui/react";
import api, { getApiError } from "../../api/client";
import Badge from "../../components/Badge";
import Avatar from "../../components/Avatar";
import Button from "../../components/Button";
import Card from "../../components/Card";
import EmptyState from "../../components/EmptyState";
import ErrorState from "../../components/ErrorState";
import PageHeader from "../../components/PageHeader";
import PageSeo from "../../components/PageSeo";
import PageSkeleton from "../../components/PageSkeleton";
import { formatEventDate } from "../../components/event-date";

const tabs = [
  { id: "upcoming", label: "Upcoming" },
  { id: "applied", label: "Applied" },
  { id: "past", label: "Past" },
];
function getGroup(application) {
  const eventDate = application.eventId?.date
    ? new Date(application.eventId.date)
    : null;
  if (
    ["attended", "noShow", "rejected"].includes(application.status) ||
    (eventDate && eventDate < new Date())
  )
    return "past";
  if (application.status === "accepted") return "upcoming";
  return "applied";
}

function ApplicationCard({ application }) {
  const event = application.eventId;
  return (
    <Card className="grid gap-4 p-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:p-5">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <Badge status={application.status} />
          <span className="text-xs text-slate-500">
            Applied{" "}
            {application.createdAt
              ? new Date(application.createdAt).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                  timeZone: "Asia/Kolkata",
                })
              : ""}
          </span>
        </div>
        <h2 className="mt-3 text-lg font-bold">
          {event?.title || "Event details unavailable"}
        </h2>
        <div className="mt-2 flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
          <Avatar
            name={event?.organizer?.displayName || "Organizer not available"}
            src={event?.organizer?.photo}
            size="sm"
          />
          <span>
            {event?.organizer?.displayName
              ? `Organized by ${event.organizer.displayName}`
              : "Organizer not available"}
          </span>
        </div>
        <p className="mt-2 flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
          <CalendarDays size={16} aria-hidden="true" />
          {event?.date ? formatEventDate(event.date) : "Date unavailable"}
        </p>
        <p className="mt-1 flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
          <MapPin size={16} aria-hidden="true" />
          {event ? `${event.city} · ${event.venue}` : "Venue unavailable"}
        </p>
        <p className="mt-2 text-sm font-semibold">
          Role: {event?.roleName || "Volunteer"}
        </p>
        <Link
          to={event?._id ? `/events/${event._id}` : "/app/my-events"}
          className="mt-2 inline-flex min-h-11 items-center text-sm font-semibold text-indigo-700 underline underline-offset-4 dark:text-indigo-300"
        >
          View event details
        </Link>
      </div>
      <div className="flex flex-wrap items-center gap-2 sm:justify-end">
        {application.status === "accepted" && (
          <Link
            to={`/app/my-events/${application._id}/card`}
            className="inline-flex min-h-11 items-center justify-center rounded-lg bg-indigo-700 px-4 text-sm font-semibold text-white hover:bg-indigo-800"
          >
            Show ID card
          </Link>
        )}
        {["applied", "accepted"].includes(application.status) && (
          <div className="flex items-center gap-2">
            <Button
              disabled
              variant="secondary"
              aria-describedby={`cancel-${application._id}`}
            >
              Cancel
            </Button>
            <span
              id={`cancel-${application._id}`}
              className="text-xs text-slate-500"
            >
              Coming soon
            </span>
          </div>
        )}
      </div>
    </Card>
  );
}

export default function MyApplicationsPage() {
  const [applications, setApplications] = useState([]);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const [selected, setSelected] = useState("upcoming");
  const load = useCallback(async () => {
    setStatus("loading");
    setError("");
    try {
      const response = await api.get("/me/applications");
      setApplications(response.data.applications);
      setStatus("ready");
    } catch (requestError) {
      setError(getApiError(requestError, "We couldn’t load your events."));
      setStatus("error");
    }
  }, []);
  useEffect(() => {
    void load();
  }, [load]);
  const visible = useMemo(
    () =>
      applications.filter((application) => getGroup(application) === selected),
    [applications, selected],
  );

  return (
    <div className="mx-auto max-w-4xl">
      <PageSeo
        title="My events"
        description="Track your CrewUp applications and accepted volunteer shifts."
      />
      <PageHeader
        eyebrow="Your volunteer journey"
        title="My events"
        description="Check your applications, upcoming shifts, and event ID cards."
      />
      <Tabs
        selectedKey={selected}
        onSelectionChange={(key) => setSelected(String(key))}
        className="w-full"
      >
        <Tabs.ListContainer>
          <Tabs.List aria-label="My event categories" className="w-full">
            {tabs.map(({ id, label }) => (
              <Tabs.Tab key={id} id={id} className="flex-1">
                {label}
                <Tabs.Indicator />
              </Tabs.Tab>
            ))}
          </Tabs.List>
        </Tabs.ListContainer>
        {tabs.map(({ id, label }) => (
          <Tabs.Panel key={id} id={id} className="pt-5">
            <section aria-live="polite">
              {status === "loading" && (
                <PageSkeleton label="Loading your events" />
              )}
              {status === "error" && (
                <ErrorState
                  title="Couldn’t load your events"
                  message={error}
                  onRetry={load}
                />
              )}
              {status === "ready" && visible.length === 0 && (
                <EmptyState
                  title={
                    label === "Past"
                      ? "No past events"
                      : label === "Applied"
                        ? "No applications waiting"
                        : "No upcoming events"
                  }
                  description={
                    id === "upcoming"
                      ? "Accepted shifts will appear here with an ID card for check-in."
                      : "Explore events and apply to a role that suits you."
                  }
                  action={
                    <Link
                      to="/app/events"
                      className="inline-flex min-h-11 items-center rounded-lg bg-indigo-700 px-4 font-semibold text-white"
                    >
                      Explore events
                    </Link>
                  }
                />
              )}
              {status === "ready" && visible.length > 0 && (
                <div className="grid gap-3">
                  {visible.map((application) => (
                    <ApplicationCard
                      key={application._id}
                      application={application}
                    />
                  ))}
                </div>
              )}
            </section>
          </Tabs.Panel>
        ))}
      </Tabs>
    </div>
  );
}
