export default function ScoreRing({ score = 0, size = 176 }) {
  const radius = 68;
  const circumference = 2 * Math.PI * radius;
  const bounded = Math.max(0, Math.min(100, Number(score) || 0));
  return (
    <div
      className="relative grid shrink-0 place-items-center"
      style={{ width: size, height: size }}
      role="img"
      aria-label={`Trust score ${bounded} out of 100`}
    >
      <svg
        viewBox="0 0 160 160"
        className="size-full -rotate-90"
        aria-hidden="true"
      >
        <circle
          cx="80"
          cy="80"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="11"
          className="text-slate-200 dark:text-slate-700"
        />
        <circle
          cx="80"
          cy="80"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="11"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - bounded / 100)}
          className="text-indigo-700 dark:text-indigo-400"
        />
      </svg>
      <span className="absolute text-center">
        <span className="block font-heading text-4xl font-bold text-slate-950 dark:text-white">
          {bounded}
        </span>
        <span className="text-sm text-slate-500">of 100</span>
      </span>
    </div>
  );
}
