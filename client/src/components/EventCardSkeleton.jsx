import { Skeleton } from "@heroui/react";
import Card from "./Card";

export default function EventCardSkeleton() {
  return (
    <Card aria-hidden="true" className="space-y-4 p-5">
      <Skeleton className="h-6 w-28 rounded-full" />
      <Skeleton className="h-7 w-4/5 rounded-lg" />
      <Skeleton className="h-4 w-full rounded-lg" />
      <Skeleton className="h-4 w-2/3 rounded-lg" />
      <Skeleton className="h-11 w-full rounded-lg" />
    </Card>
  );
}
