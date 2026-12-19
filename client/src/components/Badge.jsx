import { Chip } from "@heroui/react";

const statusStyles = {
  applied: "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200",
  accepted: "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-200",
  attended: "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-200",
  rejected: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200",
  noShow: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200",
  cancelled:
    "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200",
  open: "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-200",
  full: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200",
};

export default function Badge({ children, status, className = "" }) {
  const value = status || children;
  const formatted =
    value === "noShow"
      ? "No-show"
      : String(value)
          .replace(/([A-Z])/g, " $1")
          .replace(/^./, (letter) => letter.toUpperCase());
  const label =
    ["open", "full"].includes(value) && children ? children : formatted;
  const color = ["accepted", "attended", "open"].includes(value)
    ? "success"
    : ["rejected", "noShow", "full"].includes(value)
      ? "danger"
      : ["applied"].includes(value)
        ? "warning"
        : "default";
  return (
    <Chip
      color={color}
      variant="soft"
      className={`inline-flex min-h-7 items-center rounded-full border border-transparent px-2.5 text-xs font-semibold ${statusStyles[value] || "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200"} ${className}`}
    >
      <Chip.Label>{label}</Chip.Label>
    </Chip>
  );
}
