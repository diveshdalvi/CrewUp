import { Link } from "react-router-dom";
import { Check, Circle } from "lucide-react";
import Card from "./Card";
import { ProgressBar, Label } from "@heroui/react";

const labels = {
  name: "Full name",
  mobile: "Mobile number",
  city: "City",
  gender: "Gender",
  dateOfBirth: "Date of birth",
  termsAcceptedAt: "Terms accepted",
  privacyAcceptedAt: "Privacy policy accepted",
};

export default function ProfileCompletionCard({
  completion = 0,
  missingFields = [],
  compact = false,
  profileTo = "/app/profile",
}) {
  return (
    <Card className="p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-bold text-slate-950 dark:text-white">
            Profile completion
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            {completion}% complete
          </p>
        </div>
        <Link
          to={profileTo}
          className="inline-flex min-h-11 items-center rounded-lg px-3 text-sm font-semibold text-indigo-700 underline underline-offset-4 dark:text-indigo-300"
        >
          Review
        </Link>
      </div>
      <ProgressBar
        aria-label="Profile completion"
        value={completion}
        className="mt-3"
      >
        <Label className="sr-only">Profile completion</Label>
        <ProgressBar.Track className="h-2">
          <ProgressBar.Fill />
        </ProgressBar.Track>
      </ProgressBar>
      {!compact && missingFields.length > 0 && (
        <ul className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
          {missingFields.map((field) => (
            <li
              key={field}
              className="flex items-center gap-2 text-slate-600 dark:text-slate-300"
            >
              <Circle size={15} aria-hidden="true" />
              {labels[field] || field}
            </li>
          ))}
        </ul>
      )}
      {missingFields.length === 0 && (
        <p className="mt-3 flex items-center gap-2 text-sm text-green-800 dark:text-green-300">
          <Check size={16} aria-hidden="true" />
          Your profile is ready to apply.
        </p>
      )}
    </Card>
  );
}
