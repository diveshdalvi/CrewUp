export default function Avatar({ name = "", src = "", size = "md" }) {
  const dimensions =
    size === "lg"
      ? "size-20 text-2xl"
      : size === "sm"
        ? "size-10 text-sm"
        : "size-14 text-lg";
  const initials =
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "?";
  const pixelSize = size === "lg" ? 80 : size === "sm" ? 40 : 56;
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-indigo-100 font-bold text-indigo-800 dark:bg-indigo-900 dark:text-indigo-100 ${dimensions}`}
    >
      {src ? (
        <img
          src={src}
          alt={`${name || "User"} profile`}
          width={pixelSize}
          height={pixelSize}
          className="size-full object-cover"
        />
      ) : (
        <span aria-hidden="true">{initials}</span>
      )}
    </span>
  );
}
