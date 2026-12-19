import { useState } from "react";
import {
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  UserRound,
  UsersRound,
} from "lucide-react";
import { Link } from "react-router-dom";
import Button from "../components/Button";
import Card from "../components/Card";
import PageHeader from "../components/PageHeader";
import PageSeo from "../components/PageSeo";

const steps = {
  volunteers: [
    [
      "Create your profile",
      "Add the details organizers need to review your application.",
      UserRound,
    ],
    [
      "Apply to a role",
      "Review the event, role, date, location, and pay or perks before applying.",
      CalendarDays,
    ],
    [
      "Check in with your QR",
      "When accepted, show the organizer your ID card or check-in code.",
      CheckCircle2,
    ],
  ],
  organizers: [
    [
      "Post an event",
      "Share the role, schedule, location, positions, pay, and perks.",
      CalendarDays,
    ],
    [
      "Pick your crew",
      "Review applicants and accept volunteers while positions remain.",
      UsersRound,
    ],
    [
      "Check in on event day",
      "Scan a QR or enter a volunteer’s check-in code.",
      ClipboardCheck,
    ],
  ],
};

export default function HowItWorksPage() {
  const [audience, setAudience] = useState("volunteers");
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
      <PageSeo
        title="How it works"
        description="Learn how volunteers and organizers use CrewUp."
      />
      <PageHeader
        eyebrow="A clear path from listing to check-in"
        title="How CrewUp works"
        description="The process stays simple, with event details and expectations visible up front."
      />
      <div
        className="mb-8 flex flex-wrap gap-2"
        role="group"
        aria-label="Choose a guide"
      >
        <Button
          variant={audience === "volunteers" ? "primary" : "secondary"}
          aria-pressed={audience === "volunteers"}
          onClick={() => setAudience("volunteers")}
        >
          For volunteers
        </Button>
        <Button
          variant={audience === "organizers" ? "primary" : "secondary"}
          aria-pressed={audience === "organizers"}
          onClick={() => setAudience("organizers")}
        >
          For organizers
        </Button>
      </div>
      <ol className="grid gap-4 md:grid-cols-3">
        {steps[audience].map(([title, description, Icon], index) => (
          <li key={title}>
            <Card className="h-full p-6">
              <span className="grid size-12 place-items-center rounded-xl bg-indigo-50 text-crewup dark:bg-indigo-950">
                <Icon aria-hidden="true" size={22} />
              </span>
              <p className="mt-5 text-xs font-bold text-crewup">
                STEP {index + 1}
              </p>
              <h2 className="mt-2 text-xl font-bold">{title}</h2>
              <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
                {description}
              </p>
            </Card>
          </li>
        ))}
      </ol>
      <section className="mt-12" aria-labelledby="trust-score-heading">
        <h2 id="trust-score-heading" className="text-2xl font-bold">
          Trust score rules
        </h2>
        <p className="mt-2 text-slate-600 dark:text-slate-300">
          Your score starts at 70 and stays between 0 and 100.
        </p>
        <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
          <table className="w-full min-w-[440px] text-left text-sm">
            <thead className="bg-slate-100 dark:bg-slate-800">
              <tr>
                <th className="p-4">What happens</th>
                <th className="p-4">Score change</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-t border-slate-200 dark:border-slate-700">
                <td className="p-4">Attend an accepted event</td>
                <td className="p-4 font-semibold text-green-700 dark:text-green-300">
                  +3 points
                </td>
              </tr>
              <tr className="border-t border-slate-200 dark:border-slate-700">
                <td className="p-4">No-show</td>
                <td className="p-4 font-semibold text-red-700 dark:text-red-300">
                  −20 points
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
          See every score change and its reason on your{" "}
          <Link to="/score" className="font-semibold text-crewup underline">
            score page
          </Link>
          .
        </p>
      </section>
      <p className="mt-10 text-sm text-slate-600 dark:text-slate-300">
        More details in our{" "}
        <Link className="font-semibold text-crewup underline" to="/faq">
          FAQ
        </Link>
        .
      </p>
    </div>
  );
}
