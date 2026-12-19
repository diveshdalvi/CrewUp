export default function EmptyState({ title, description, action }) {
  return (
    <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center dark:border-slate-700 dark:bg-slate-900">
      <div
        aria-hidden="true"
        className="mx-auto mb-5 grid size-16 place-items-center rounded-2xl bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-200"
      >
        <svg
          viewBox="0 0 48 48"
          fill="none"
          className="size-10"
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect
            x="7"
            y="10"
            width="34"
            height="29"
            rx="5"
            stroke="currentColor"
            strokeWidth="2.5"
          />
          <path
            d="M7 19h34M15 7v7m18-7v7"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            d="m18 29 4 4 9-9"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <h2 className="text-lg font-bold text-slate-900 dark:text-white">
        {title}
      </h2>
      {description && (
        <p className="mx-auto mt-2 max-w-md text-sm text-slate-600 dark:text-slate-300">
          {description}
        </p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
