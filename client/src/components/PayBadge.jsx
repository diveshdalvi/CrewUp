import { Chip } from "@heroui/react";

export default function PayBadge({ pay = 0 }) {
  const label =
    pay > 0 ? `Paid · ₹${Number(pay).toLocaleString("en-IN")}` : "Free";
  return (
    <Chip
      variant="soft"
      color={pay > 0 ? "accent" : "success"}
      className="min-h-7"
    >
      <Chip.Label>{label}</Chip.Label>
    </Chip>
  );
}
