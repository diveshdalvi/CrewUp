import { useCallback, useEffect, useMemo, useState } from "react";
import { Drawer } from "@heroui/react";
import { SlidersHorizontal } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import api, { getApiError } from "../../api/client";
import Button from "../../components/Button";
import EmptyState from "../../components/EmptyState";
import ErrorState from "../../components/ErrorState";
import EventCard from "../../components/EventCard";
import EventCardSkeleton from "../../components/EventCardSkeleton";
import PageHeader from "../../components/PageHeader";
import PageSeo from "../../components/PageSeo";

const cities = ["", "Mumbai", "Delhi", "Bengaluru", "Chennai"];
const serverFields = ["type", "city", "from", "to", "sort"];

function FilterFields({ draft, update }) {
  const fieldClass =
    "min-h-11 rounded-lg border border-slate-300 bg-white px-3 text-base font-normal dark:border-slate-700 dark:bg-slate-950";
  return (
    <>
      <label className="grid gap-1.5 text-sm font-semibold">
        Search
        <input
          type="search"
          value={draft.q || ""}
          onChange={(e) => update("q", e.target.value)}
          placeholder="Role, event, or city"
          className={fieldClass}
        />
      </label>
      <label className="grid gap-1.5 text-sm font-semibold">
        Type
        <select
          value={draft.type || ""}
          onChange={(e) => update("type", e.target.value)}
          className={fieldClass}
        >
          <option value="">All</option>
          <option value="free">Free</option>
          <option value="paid">Paid</option>
        </select>
      </label>
      <label className="grid gap-1.5 text-sm font-semibold">
        City
        <select
          value={draft.city || ""}
          onChange={(e) => update("city", e.target.value)}
          className={fieldClass}
        >
          {cities.map((city) => (
            <option key={city} value={city}>
              {city || "All cities"}
            </option>
          ))}
        </select>
      </label>
      <label className="grid gap-1.5 text-sm font-semibold">
        Date from
        <input
          type="date"
          value={draft.from || ""}
          onChange={(e) => update("from", e.target.value)}
          className={fieldClass}
        />
      </label>
      <label className="grid gap-1.5 text-sm font-semibold">
        Date to
        <input
          type="date"
          value={draft.to || ""}
          onChange={(e) => update("to", e.target.value)}
          className={fieldClass}
        />
      </label>
      <label className="grid gap-1.5 text-sm font-semibold">
        Sort by
        <select
          value={draft.sort || "date"}
          onChange={(e) => update("sort", e.target.value)}
          className={fieldClass}
        >
          <option value="date">Soonest</option>
          <option value="pay">Highest pay</option>
        </select>
      </label>
    </>
  );
}

export default function EventsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.toString();
  const [localDraft, setLocalDraft] = useState(null);
  const draft =
    localDraft?.query === query
      ? localDraft.value
      : Object.fromEntries(new URLSearchParams(query).entries());
  const [events, setEvents] = useState([]);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const apiQuery = useMemo(() => {
    const params = new URLSearchParams();
    const currentParams = new URLSearchParams(query);
    serverFields.forEach((key) => {
      if (currentParams.get(key)) params.set(key, currentParams.get(key));
    });
    return params.toString();
  }, [query]);

  const load = useCallback(async () => {
    setStatus("loading");
    setError("");
    try {
      const response = await api.get(
        apiQuery ? `/events?${apiQuery}` : "/events",
      );
      setEvents(response.data.events);
      setStatus("ready");
    } catch (requestError) {
      setError(getApiError(requestError, "We couldn’t load events."));
      setStatus("error");
    }
  }, [apiQuery]);

  useEffect(() => {
    void Promise.resolve().then(load);
  }, [load]);
  function update(field, value) {
    setLocalDraft({ query, value: { ...draft, [field]: value } });
  }
  function applyFilters(event) {
    event.preventDefault();
    const next = new URLSearchParams();
    Object.entries(draft).forEach(([key, value]) => {
      if (value) next.set(key, value);
    });
    setLocalDraft(null);
    setSearchParams(next);
  }
  function clearFilters() {
    setLocalDraft(null);
    setSearchParams({});
  }

  const visibleEvents = useMemo(() => {
    const q = (new URLSearchParams(query).get("q") || "")
      .trim()
      .toLocaleLowerCase();
    if (!q) return events;
    return events.filter((event) =>
      [
        event.title,
        event.description,
        event.roleName,
        event.city,
        event.venue,
      ].some((value) =>
        String(value || "")
          .toLocaleLowerCase()
          .includes(q),
      ),
    );
  }, [events, query]);
  const hasFilters = Boolean(query);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <PageSeo
        title="Find events"
        description="Browse volunteer roles and filter CrewUp events by city, date, and pay."
      />
      <PageHeader
        eyebrow="Find your next good thing"
        title="Volunteer events"
        description="Review the role, date, location, and pay or perks before you apply."
      />
      <div className="mb-6">
        <form
          onSubmit={applyFilters}
          aria-label="Filter events"
          className="hidden gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900 md:grid md:grid-cols-3 lg:grid-cols-4"
        >
          <FilterFields draft={draft} update={update} />
          <div className="flex items-end gap-2">
            <Button type="submit" className="flex-1">
              Apply filters
            </Button>
            {hasFilters && (
              <Button type="button" variant="secondary" onClick={clearFilters}>
                Clear
              </Button>
            )}
          </div>
        </form>
        <div className="md:hidden">
          <Drawer>
            <Drawer.Trigger className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-900 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800">
              <SlidersHorizontal size={17} aria-hidden="true" /> Search and
              filters
            </Drawer.Trigger>
            <Drawer.Backdrop>
              <Drawer.Content placement="bottom" className="max-h-[90vh]">
                <Drawer.Dialog aria-label="Search and filter events">
                  <Drawer.Handle />
                  <Drawer.Header>
                    <Drawer.Heading>Search and filters</Drawer.Heading>
                  </Drawer.Header>
                  <Drawer.Body>
                    <form
                      id="mobile-event-filters"
                      onSubmit={applyFilters}
                      className="grid gap-4"
                    >
                      <FilterFields draft={draft} update={update} />
                    </form>
                  </Drawer.Body>
                  <Drawer.Footer className="flex-row justify-end gap-2">
                    <Button slot="close" variant="secondary">
                      Close
                    </Button>
                    {hasFilters && (
                      <Button
                        slot="close"
                        variant="secondary"
                        onClick={clearFilters}
                      >
                        Clear filters
                      </Button>
                    )}
                    <Button
                      slot="close"
                      type="submit"
                      form="mobile-event-filters"
                    >
                      Apply
                    </Button>
                  </Drawer.Footer>
                </Drawer.Dialog>
              </Drawer.Content>
            </Drawer.Backdrop>
          </Drawer>
        </div>
      </div>
      <div className="mb-4 flex items-center justify-between gap-3">
        <p
          className="text-sm text-slate-600 dark:text-slate-300"
          aria-live="polite"
        >
          {status === "ready"
            ? `${visibleEvents.length} ${visibleEvents.length === 1 ? "event" : "events"}`
            : "Loading events…"}
        </p>
        {searchParams.get("q") && (
          <Link
            to="/events"
            className="min-h-11 content-center text-sm font-semibold text-crewup underline"
          >
            Clear search
          </Link>
        )}
      </div>
      {status === "loading" && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <EventCardSkeleton key={i} />
          ))}
        </div>
      )}
      {status === "error" && (
        <ErrorState
          title="Couldn’t load events"
          message={error}
          onRetry={load}
        />
      )}
      {status === "ready" && visibleEvents.length === 0 && (
        <EmptyState
          title={hasFilters ? "No events match these filters" : "No events yet"}
          description={
            hasFilters
              ? "Try another search or clear the filters to see all listings."
              : "New opportunities will appear here when organizers post them."
          }
          action={
            hasFilters && <Button onClick={clearFilters}>Clear filters</Button>
          }
        />
      )}
      {status === "ready" && visibleEvents.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visibleEvents.map((event) => (
            <EventCard key={event._id} event={event} />
          ))}
        </div>
      )}
    </div>
  );
}
