import { ArrowRight, CalendarDays, MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import Badge from "./Badge";
import Card from "./Card";
import PayBadge from "./PayBadge";
import { formatEventDate } from "./event-date";

export default function EventCard({ event }) {
  const openSpots = Math.max(0, event.headcount - event.filledCount);
  const open = openSpots > 0;
  return (
    <Card className="group flex h-full flex-col overflow-hidden transition duration-200 hover:-translate-y-0.5 hover:shadow-md motion-reduce:transform-none">
      <div className="h-2 bg-gradient-to-r from-indigo-700 via-indigo-500 to-amber-400" />
      <div className="flex h-full flex-col p-5">
        <div className="flex items-center justify-between gap-3">
          <Badge status={open ? "open" : "full"}>
            {open ? `${openSpots} spots open` : "Full"}
          </Badge>
          <PayBadge pay={event.pay} />
        </div>
        <h2 className="mt-4 text-xl font-bold text-slate-950 dark:text-white">
          {event.title}
        </h2>
        <p className="mt-1 text-sm font-medium text-slate-600 dark:text-slate-300">
          {event.organizer?.displayName
            ? `Organized by ${event.organizer.displayName}`
            : "Organizer not available"}
        </p>
        <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
          {event.description}
        </p>
        <div className="mt-auto space-y-2 pt-5 text-sm text-slate-600 dark:text-slate-300">
          <p className="flex items-center gap-2">
            <CalendarDays size={17} aria-hidden="true" />
            {formatEventDate(event.date)}
          </p>
          <p className="flex items-center gap-2">
            <MapPin size={17} aria-hidden="true" />
            {event.city} · {event.venue}
          </p>
          <p className="font-semibold text-slate-800 dark:text-slate-100">
            {event.roleName}
          </p>
          <Link
            to={`/events/${event._id}`}
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-crewup px-4 text-sm font-semibold text-white hover:bg-indigo-800 focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            View event <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </Card>
  );
}
