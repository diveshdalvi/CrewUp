import { Spinner as HeroSpinner } from "@heroui/react";

export default function Spinner({ label = "Loading" }) {
  return (
    <div
      className="flex items-center justify-center gap-3 py-12 text-sm font-medium text-slate-600"
      role="status"
    >
      <HeroSpinner aria-label={label} size="md" color="accent" />
      <span>{label}…</span>
    </div>
  );
}
