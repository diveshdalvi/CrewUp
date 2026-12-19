import { Card as HeroCard } from "@heroui/react";

export default function Card({ children, className = "", ...props }) {
  return (
    <HeroCard
      className={`rounded-xl border border-slate-200 bg-white text-slate-950 shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-50 ${className}`}
      {...props}
    >
      <HeroCard.Content className="p-0">{children}</HeroCard.Content>
    </HeroCard>
  );
}
