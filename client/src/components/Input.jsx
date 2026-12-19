import { Input as HeroInput } from "@heroui/react";

export default function Input({ id, label, error, className = "", ...props }) {
  return (
    <div className="grid gap-1.5 text-left">
      <label htmlFor={id} className="text-sm font-semibold text-slate-700">
        {label}
      </label>
      <HeroInput
        data-slot="input"
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`flex min-h-11 w-full rounded-lg border bg-white px-3 py-2 text-base text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus-visible:border-crewup focus-visible:ring-2 focus-visible:ring-indigo-100 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-red-500 aria-invalid:ring-2 aria-invalid:ring-red-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-50 ${error ? "border-red-500" : "border-slate-300"} ${className}`}
        {...props}
      />
      {error && (
        <p id={`${id}-error`} className="text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
