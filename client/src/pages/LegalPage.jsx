import { Link } from "react-router-dom";
import Card from "../components/Card";
import PageHeader from "../components/PageHeader";
import PageSeo from "../components/PageSeo";

const terms = [
  [
    "acceptance",
    "Acceptance",
    "Using CrewUp means you agree to these placeholder terms. This portfolio project is provided for demonstration and may change as it is developed.",
  ],
  [
    "accounts",
    "Accounts and age",
    "Keep your account details accurate and secure. Volunteers must be at least 18 years old. Organizers are responsible for accurate event details and requirements.",
  ],
  [
    "conduct",
    "Event participation and conduct",
    "Treat participants respectfully and follow the organizer’s event instructions. Event arrangements are between volunteers and organizers.",
  ],
  [
    "score",
    "Trust score",
    "The score starts at 70 and stays between 0 and 100. Attending adds 3 points; a no-show subtracts 20 points.",
  ],
  [
    "cancellations",
    "Cancellations",
    "If you cannot attend, cancel as early as you can. Early cancellations do not affect the score under the current rules.",
  ],
  ["contact", "Contact", "Questions can be sent to support@crewup.example."],
];
const privacy = [
  [
    "collected",
    "Information collected",
    "CrewUp stores information needed to operate accounts and events: name, email, mobile number, gender, city, date of birth, skills, profile photo, bio, event details, and applications.",
  ],
  [
    "use",
    "How information is used",
    "Profile and application information helps organizers review applications and manage volunteers. The interface does not show your password.",
  ],
  [
    "sharing",
    "What organizers can see",
    "Organizers can review volunteer profile information and trust scores needed to manage their events. Mobile numbers and email addresses should not be exposed in volunteer listings.",
  ],
  [
    "cookies",
    "Cookies and security",
    "CrewUp uses a login session cookie. We take reasonable steps to protect account information.",
  ],
  [
    "deletion",
    "Your choices and deletion",
    "You can stop using CrewUp at any time. Account deletion is not available in this portfolio version. Contact privacy@crewup.example with questions about your information.",
  ],
];

export default function LegalPage({ type }) {
  const isTerms = type === "terms";
  const sections = isTerms ? terms : privacy;
  const title = isTerms ? "Terms of use" : "Privacy policy";
  return (
    <article className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:py-14">
      <PageSeo
        title={title}
        description={`${title} for the CrewUp portfolio project.`}
      />
      <Link
        to="/"
        className="inline-flex min-h-11 items-center font-semibold text-crewup"
      >
        ← Back to CrewUp
      </Link>
      <PageHeader
        eyebrow="CrewUp · Placeholder policy"
        title={title}
        description="This page documents the current portfolio project behavior."
      />
      <p
        role="note"
        className="mb-6 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm font-semibold leading-6 text-amber-950 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-100"
      >
        Placeholder text for a portfolio project. Not legal advice.
      </p>
      <Card className="mb-6 p-5">
        <h2 className="text-lg font-bold">On this page</h2>
        <nav
          aria-label="Table of contents"
          className="mt-3 flex flex-wrap gap-x-5 gap-y-2"
        >
          {sections.map(([id, label]) => (
            <a
              key={id}
              href={`#${id}`}
              className="min-h-11 content-center text-sm font-semibold text-crewup underline"
            >
              {label}
            </a>
          ))}
        </nav>
      </Card>
      <Card className="grid gap-0 divide-y divide-slate-200 px-5 dark:divide-slate-700 sm:px-8">
        {sections.map(([id, heading, body], i) => (
          <section id={id} key={id} className="scroll-mt-24 py-6">
            <h2 className="text-xl font-bold">
              {i + 1}. {heading}
            </h2>
            <p className="mt-2 text-sm leading-7 text-slate-600 dark:text-slate-300">
              {body}
            </p>
          </section>
        ))}
      </Card>
    </article>
  );
}
