import { useEffect, useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  QrCode,
  ShieldCheck,
  Star,
  UserRound,
  UsersRound,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import api, { getApiError } from "../api/client";
import Button from "../components/Button";
import Card from "../components/Card";
import EmptyState from "../components/EmptyState";
import ErrorState from "../components/ErrorState";
import EventCard from "../components/EventCard";
import EventCardSkeleton from "../components/EventCardSkeleton";
import PageSeo from "../components/PageSeo";

const cities = ["Mumbai", "Delhi", "Bengaluru", "Chennai"];
const categories = [
  "Gaming",
  "Music",
  "Tech",
  "Hackathon",
  "Concert",
  "College fest",
  "Sports",
  "Other",
];
const features = [
  [
    "Profile details",
    "Organizers review the volunteer information provided for an application.",
    UserRound,
  ],
  [
    "Trust score",
    "See a score from 0 to 100 and a reason for each change.",
    Star,
  ],
  [
    "QR ID cards",
    "Accepted volunteers can show their event check-in code.",
    QrCode,
  ],
  [
    "Easy check-in",
    "Organizers can scan a QR or enter a code.",
    ClipboardCheck,
  ],
  [
    "Clear roles and pay",
    "Event pages show the role, schedule, pay, and perks.",
    CalendarDays,
  ],
  [
    "Skills that count",
    "Add skills to your profile for organizers to review.",
    UsersRound,
  ],
];

export default function LandingPage() {
  const [events, setEvents] = useState([]);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const [search, setSearch] = useState({ city: "", date: "", type: "" });
  const navigate = useNavigate();

  async function loadEvents() {
    setStatus("loading");
    try {
      const response = await api.get("/events");
      setEvents(
        response.data.events
          .filter((event) => new Date(event.date) >= new Date())
          .slice(0, 6),
      );
      setStatus("ready");
      setError("");
    } catch (requestError) {
      setStatus("error");
      setError(getApiError(requestError, "We couldn’t load events."));
    }
  }

  useEffect(() => {
    void Promise.resolve().then(loadEvents);
  }, []);

  function submitSearch(event) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (search.city) params.set("city", search.city);
    if (search.date) {
      params.set("from", search.date);
      params.set("to", search.date);
    }
    if (search.type) params.set("type", search.type);
    navigate(`/events${params.size ? `?${params.toString()}` : ""}`);
  }

  return (
    <div className="overflow-hidden bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-50">
      <PageSeo
        title="Work the events you love"
        description="CrewUp connects volunteers with event roles in gaming, music, tech, and more."
      />
      <section className="relative isolate bg-slate-50 dark:bg-slate-900">
        <div
          aria-hidden="true"
          className="absolute -right-24 -top-20 -z-10 size-96 rounded-full bg-indigo-200/60 blur-3xl dark:bg-indigo-800/30"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-24 left-1/3 -z-10 size-72 rounded-full bg-amber-100 blur-3xl dark:bg-amber-900/20"
        />
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 sm:py-20 md:grid-cols-[1.05fr_.95fr] lg:px-8 lg:py-24">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-white px-3 py-2 text-sm font-semibold text-crewup dark:border-indigo-900 dark:bg-slate-950">
              <ShieldCheck size={17} aria-hidden="true" /> Roles and
              expectations up front
            </p>
            <h1 className="mt-6 max-w-2xl text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              Work the events you love.{" "}
              <span className="text-crewup">
                Build a record organizers trust.
              </span>
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-8 text-slate-600 dark:text-slate-300">
              CrewUp connects young people with gaming, music, tech and
              hackathon events. Profile details, clear roles, QR check-in.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/events"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-crewup px-5 font-semibold text-white hover:bg-indigo-800"
              >
                Find events <ArrowRight size={17} aria-hidden="true" />
              </Link>
              <Link
                to="/register"
                className="inline-flex min-h-12 items-center justify-center rounded-lg border border-slate-300 bg-white px-5 font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              >
                Post an event
              </Link>
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-lg">
            <Card className="relative overflow-hidden p-5 shadow-xl sm:p-7">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-crewup">
                    CREWUP · EXAMPLE
                  </p>
                  <h2 className="mt-1 text-xl font-bold">
                    Your event day, organized
                  </h2>
                </div>
                <span className="grid size-12 place-items-center rounded-xl bg-amber-100 text-amber-800">
                  <QrCode size={24} aria-hidden="true" />
                </span>
              </div>
              <div className="mt-6 grid gap-3">
                <div className="rounded-xl bg-indigo-50 p-4 dark:bg-indigo-950">
                  <p className="text-xs font-bold uppercase tracking-wide text-indigo-700 dark:text-indigo-200">
                    Volunteer ID
                  </p>
                  <p className="mt-1 text-lg font-bold">
                    Your name · Accepted crew
                  </p>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                    Role, date, and check-in code together.
                  </p>
                </div>
                <div className="flex items-center gap-3 rounded-xl border border-slate-200 p-4 dark:border-slate-700">
                  <span className="grid size-11 place-items-center rounded-lg bg-amber-100 text-amber-900">
                    <CheckCircle2 size={21} aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-semibold">Ready to check in</p>
                    <p className="text-sm text-slate-600 dark:text-slate-300">
                      Illustrative example
                    </p>
                  </div>
                </div>
              </div>
              <div className="mt-5 grid grid-cols-5 gap-2" aria-hidden="true">
                {Array.from({ length: 25 }, (_, i) => (
                  <span
                    key={i}
                    className={`aspect-square rounded-sm ${[0, 1, 3, 5, 7, 9, 10, 12, 14, 15, 17, 19, 20, 21, 23, 24].includes(i) ? "bg-slate-900 dark:bg-white" : "bg-slate-200 dark:bg-slate-700"}`}
                  />
                ))}
              </div>
            </Card>
          </div>
        </div>
      </section>

      <section className="mx-auto -mt-5 max-w-6xl px-4 sm:px-6">
        <form
          onSubmit={submitSearch}
          className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-lg dark:border-slate-700 dark:bg-slate-900 sm:grid-cols-2 sm:p-5 lg:grid-cols-[1.1fr_1fr_1fr_auto]"
        >
          <label className="grid gap-1.5 text-sm font-semibold">
            City
            <select
              aria-label="City"
              value={search.city}
              onChange={(e) => setSearch({ ...search, city: e.target.value })}
              className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 text-base dark:border-slate-700 dark:bg-slate-950"
            >
              <option value="">All cities</option>
              {cities.map((city) => (
                <option key={city}>{city}</option>
              ))}
            </select>
          </label>
          <label className="grid gap-1.5 text-sm font-semibold">
            Date
            <input
              aria-label="Date"
              type="date"
              value={search.date}
              onChange={(e) => setSearch({ ...search, date: e.target.value })}
              className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 text-base dark:border-slate-700 dark:bg-slate-950"
            />
          </label>
          <label className="grid gap-1.5 text-sm font-semibold">
            Pay
            <select
              aria-label="Pay"
              value={search.type}
              onChange={(e) => setSearch({ ...search, type: e.target.value })}
              className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 text-base dark:border-slate-700 dark:bg-slate-950"
            >
              <option value="">Free or paid</option>
              <option value="free">Free</option>
              <option value="paid">Paid</option>
            </select>
          </label>
          <Button type="submit" className="self-end">
            Search events
          </Button>
        </form>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <h2 className="text-xl font-bold">Browse by interest</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {categories.map((category) => (
            <Link
              key={category}
              to={`/events?q=${encodeURIComponent(category)}`}
              className="inline-flex min-h-11 items-center rounded-full border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 hover:border-indigo-300 hover:text-crewup dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              {category}
            </Link>
          ))}
        </div>
      </section>

      <section
        className="bg-slate-50 px-4 py-14 dark:bg-slate-900 sm:px-6 lg:px-8"
        aria-labelledby="upcoming-heading"
      >
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-crewup">
                Real listings from organizers
              </p>
              <h2 id="upcoming-heading" className="mt-2 text-3xl font-bold">
                Upcoming events
              </h2>
            </div>
            <Link
              to="/events"
              className="inline-flex min-h-11 items-center gap-2 font-semibold text-crewup"
            >
              Browse all events <ArrowRight size={16} />
            </Link>
          </div>
          <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {status === "loading" && (
              <>
                <span role="status" className="sr-only">
                  Loading upcoming events
                </span>
                {Array.from({ length: 6 }, (_, i) => (
                  <EventCardSkeleton key={i} />
                ))}
              </>
            )}
            {status === "error" && (
              <div className="sm:col-span-2 lg:col-span-3">
                <ErrorState
                  title="Couldn’t load upcoming events"
                  message={error}
                  onRetry={loadEvents}
                />
              </div>
            )}
            {status === "ready" && events.length === 0 && (
              <div className="sm:col-span-2 lg:col-span-3">
                <EmptyState
                  title="No upcoming events yet"
                  description="Check back for new opportunities shared by organizers."
                  action={
                    <Link
                      className="inline-flex min-h-11 items-center rounded-lg bg-crewup px-4 font-semibold text-white"
                      to="/events"
                    >
                      Browse events
                    </Link>
                  }
                />
              </div>
            )}
            {status === "ready" &&
              events.map((event) => (
                <EventCard key={event._id} event={event} />
              ))}
          </div>
        </div>
      </section>

      <section
        id="how-it-works"
        className="scroll-mt-24 mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8"
      >
        <div className="grid gap-10 md:grid-cols-2">
          <div>
            <p className="text-sm font-semibold text-crewup">For volunteers</p>
            <h2 className="mt-2 text-2xl font-bold">Show up ready</h2>
            <ol className="mt-5 grid gap-4">
              {[
                [
                  "Create a profile",
                  "Add details organizers need to review your application.",
                ],
                [
                  "Apply to a role",
                  "Check the event details, schedule, and expectations.",
                ],
                [
                  "Check in with your QR",
                  "Show your ID card or code when you arrive.",
                ],
              ].map(([title, detail], i) => (
                <li key={title} className="flex gap-3">
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-indigo-100 text-sm font-bold text-crewup">
                    {i + 1}
                  </span>
                  <div>
                    <h3 className="font-semibold">{title}</h3>
                    <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-300">
                      {detail}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div>
            <p className="text-sm font-semibold text-crewup">For organizers</p>
            <h2 className="mt-2 text-2xl font-bold">Build your crew</h2>
            <ol className="mt-5 grid gap-4">
              {[
                [
                  "Post an event",
                  "Set the role, date, location, headcount, and pay.",
                ],
                [
                  "Pick your crew",
                  "Review applications and accept volunteers.",
                ],
                [
                  "Scan and manage",
                  "Check accepted volunteers in on event day.",
                ],
              ].map(([title, detail], i) => (
                <li key={title} className="flex gap-3">
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-amber-100 text-sm font-bold text-amber-900">
                    {i + 1}
                  </span>
                  <div>
                    <h3 className="font-semibold">{title}</h3>
                    <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-300">
                      {detail}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
        <Link
          className="mt-7 inline-flex min-h-11 items-center font-semibold text-crewup"
          to="/how-it-works"
        >
          See how CrewUp works <ArrowRight size={16} className="ml-2" />
        </Link>
      </section>

      <section className="bg-slate-50 px-4 py-14 dark:bg-slate-900 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <p className="text-sm font-semibold text-crewup">
            Tools in CrewUp today
          </p>
          <h2 className="mt-2 text-3xl font-bold">
            A clearer way to coordinate
          </h2>
          <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map(([title, body, Icon]) => (
              <Card key={title} className="p-5">
                <span className="grid size-10 place-items-center rounded-lg bg-indigo-50 text-crewup dark:bg-indigo-950">
                  <Icon size={20} aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-bold">{title}</h3>
                <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-300">
                  {body}
                </p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <Card className="flex flex-col gap-5 border-amber-200 bg-amber-50 p-6 dark:border-amber-900 dark:bg-amber-950/40 sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div>
            <h2 className="text-2xl font-bold">
              Trust starts with clear expectations
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-700 dark:text-slate-200">
              Volunteers must be 18 or older. A complete profile is needed to
              apply. Attending adds 3 score points; a no-show subtracts 20. See
              the{" "}
              <Link className="font-semibold underline" to="/faq">
                FAQ
              </Link>{" "}
              for details.
            </p>
          </div>
          <Link
            to="/for-organizers"
            className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-lg bg-crewup px-4 font-semibold text-white"
          >
            For organizers
          </Link>
        </Card>
      </section>

      <section
        id="faq"
        className="scroll-mt-24 bg-slate-50 px-4 py-14 dark:bg-slate-900 sm:px-6 lg:px-8"
      >
        <div className="mx-auto max-w-3xl">
          <p className="text-center text-sm font-semibold text-crewup">
            Good to know
          </p>
          <h2 className="mt-2 text-center text-3xl font-bold">
            Frequently asked questions
          </h2>
          <div className="mt-7 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white px-5 dark:divide-slate-700 dark:border-slate-700 dark:bg-slate-950 sm:px-7">
            {[
              [
                "Who can join?",
                "People aged 18 or over. Age is checked from your date of birth.",
              ],
              [
                "Does CrewUp cost anything?",
                "No, it is free for volunteers. Event listings show whether a role is paid or offers perks.",
              ],
              [
                "How does the trust score work?",
                "It starts at 70. Attending on time raises it; a no-show lowers it.",
              ],
            ].map(([q, a]) => (
              <details key={q} className="group py-4">
                <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 font-semibold">
                  {q}
                  <span aria-hidden="true" className="text-xl text-crewup">
                    +
                  </span>
                </summary>
                <p className="pb-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
                  {a}
                </p>
              </details>
            ))}
          </div>
          <div className="mt-5 text-center">
            <Link
              className="inline-flex min-h-11 items-center font-semibold text-crewup"
              to="/faq"
            >
              All questions and answers{" "}
              <ArrowRight size={16} className="ml-2" />
            </Link>
          </div>
        </div>
      </section>
      <section
        id="organizers"
        className="scroll-mt-24 px-4 py-14 sm:px-6 lg:px-8"
      >
        <div className="mx-auto flex max-w-7xl flex-col gap-5 rounded-2xl bg-indigo-800 p-7 text-white sm:flex-row sm:items-center sm:justify-between sm:p-10">
          <div>
            <h2 className="text-3xl font-bold">
              Bring your event crew together.
            </h2>
            <p className="mt-2 max-w-2xl text-indigo-100">
              Post an opportunity and manage applications and check-in from one
              workspace.
            </p>
          </div>
          <Link
            to="/register"
            className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-lg bg-amber-400 px-5 font-semibold text-slate-950"
          >
            Post an event <ArrowRight size={17} />
          </Link>
        </div>
      </section>
    </div>
  );
}
