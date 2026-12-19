import { Link } from "react-router-dom";

export default function Logo({ to = "/", className = "" }) {
  return (
    <Link
      to={to}
      aria-label="CrewUp home"
      className={`inline-flex items-center gap-2 font-heading text-xl font-bold tracking-tight text-crewup ${className}`}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 28 28"
        className="size-7"
        fill="none"
      >
        <rect
          x="2"
          y="2"
          width="15"
          height="15"
          rx="4"
          stroke="currentColor"
          strokeWidth="3"
        />
        <rect
          x="11"
          y="11"
          width="15"
          height="15"
          rx="4"
          stroke="#F59E0B"
          strokeWidth="3"
        />
      </svg>
      <span>CrewUp</span>
    </Link>
  );
}
