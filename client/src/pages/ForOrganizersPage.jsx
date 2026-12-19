import {
  ArrowRight,
  ClipboardCheck,
  ListChecks,
  UsersRound,
} from "lucide-react";
import { Link } from "react-router-dom";
import Card from "../components/Card";
import PageSeo from "../components/PageSeo";

const benefits = [
  [
    "Clear event listings",
    "Set the role, date, venue, headcount, pay, and perks in one place.",
    ListChecks,
  ],
  [
    "Review applicants",
    "See who has applied and accept or reject applications from your event workspace.",
    UsersRound,
  ],
  [
    "Simpler check-in",
    "Check accepted volunteers in by scanning a QR code or entering their code.",
    ClipboardCheck,
  ],
];

export default function ForOrganizersPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
      <PageSeo
        title="For organizers"
        description="Post volunteer event roles and manage applicants with CrewUp."
      />
      <section className="relative overflow-hidden rounded-3xl bg-indigo-800 px-6 py-12 text-white sm:px-10 sm:py-16 lg:px-14">
        <div
          aria-hidden="true"
          className="absolute -right-14 -top-24 size-80 rounded-full bg-amber-400/20 blur-3xl"
        />
        <div className="relative max-w-3xl">
          <p className="text-sm font-semibold text-indigo-200">
            CrewUp for organizers
          </p>
          <h1 className="mt-3 text-4xl font-bold leading-tight sm:text-5xl">
            Bring the right people together.
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-7 text-indigo-100">
            Share an event, review volunteer applications, and check your crew
            in when the day arrives.
          </p>
          <Link
            to="/register"
            className="mt-7 inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-amber-400 px-5 font-semibold text-slate-950 hover:bg-amber-300"
          >
            Create organizer account <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>
      </section>
      <section className="mt-12" aria-labelledby="organizer-benefits">
        <h2 id="organizer-benefits" className="text-2xl font-bold">
          From event details to check-in
        </h2>
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {benefits.map(([title, description, Icon]) => (
            <Card key={title} className="p-6">
              <span className="grid size-12 place-items-center rounded-xl bg-indigo-50 text-crewup dark:bg-indigo-950">
                <Icon size={22} aria-hidden="true" />
              </span>
              <h3 className="mt-5 text-lg font-bold">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
                {description}
              </p>
            </Card>
          ))}
        </div>
      </section>
      <p className="mt-9 text-sm text-slate-600 dark:text-slate-300">
        See{" "}
        <Link
          className="font-semibold text-crewup underline"
          to="/how-it-works"
        >
          how the workflow works
        </Link>{" "}
        and read the{" "}
        <Link className="font-semibold text-crewup underline" to="/faq">
          organizer FAQ
        </Link>
        .
      </p>
    </div>
  );
}
