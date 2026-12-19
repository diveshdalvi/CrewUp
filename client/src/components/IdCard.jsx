import { QRCodeSVG } from "qrcode.react";
import { CalendarDays, MapPin, Sun } from "lucide-react";
import Avatar from "./Avatar";
import Card from "./Card";
import { formatEventDate } from "./event-date";

export default function IdCard({ user, application }) {
  const event = application?.eventId;
  return (
    <Card className="mx-auto max-w-xl overflow-hidden border-indigo-200 p-0 dark:border-slate-700">
      <div className="bg-indigo-700 px-5 py-5 text-white dark:bg-slate-900 sm:px-7">
        <p className="text-sm font-semibold text-indigo-100">
          CrewUp volunteer ID
        </p>
        <h2 className="mt-1 text-2xl font-bold">
          {event?.title || "Event ID card"}
        </h2>
        <p className="mt-1 text-indigo-100">{event?.roleName || "Volunteer"}</p>
      </div>
      <div className="grid gap-5 p-5 sm:grid-cols-[1fr_auto] sm:items-center sm:p-7">
        <div className="flex items-center gap-4">
          <Avatar name={user?.name} src={user?.profilePhotoUrl} size="lg" />
          <div className="min-w-0">
            <p className="text-xl font-bold text-slate-950 dark:text-white">
              {user?.name}
            </p>
            <p className="mt-2 flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
              <CalendarDays size={16} aria-hidden="true" />
              {event?.date ? formatEventDate(event.date) : "Date unavailable"}
            </p>
            <p className="mt-1 flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
              <MapPin size={16} aria-hidden="true" />
              {event ? `${event.city} · ${event.venue}` : "Venue unavailable"}
            </p>
          </div>
        </div>
        <div className="mx-auto rounded-xl bg-white p-4 text-center sm:mx-0">
          <QRCodeSVG
            value={application?.checkInCode || ""}
            size={168}
            bgColor="#FFFFFF"
            fgColor="#0F172A"
            level="M"
            title={`Check-in QR code for ${event?.title || "event"}`}
          />
          <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
            Check-in code
          </p>
          <p className="mt-1 font-mono text-2xl font-bold tracking-[0.2em] text-slate-950">
            {application?.checkInCode}
          </p>
        </div>
        <p className="flex items-center gap-2 text-sm text-slate-500 sm:col-span-2">
          <Sun size={16} aria-hidden="true" />
          Turn your screen brightness up when showing this card.
        </p>
      </div>
    </Card>
  );
}
