import { CircleAlert } from "lucide-react";
import Button from "./Button";
import Card from "./Card";

export default function ErrorState({
  title = "We couldn’t load this page",
  message = "Something went wrong while loading this information.",
  onRetry,
  className = "",
}) {
  return (
    <Card
      role="alert"
      aria-live="assertive"
      className={`border-red-200 p-5 dark:border-red-900 ${className}`}
    >
      <div className="flex items-start gap-3">
        <CircleAlert
          size={21}
          aria-hidden="true"
          className="mt-0.5 shrink-0 text-red-700 dark:text-red-300"
        />
        <div className="min-w-0">
          <h2 className="font-bold text-red-900 dark:text-red-100">{title}</h2>
          <p className="mt-1 break-words text-sm leading-6 text-red-800 dark:text-red-200">
            {message}
          </p>
          {onRetry && (
            <Button
              type="button"
              variant="secondary"
              onPress={onRetry}
              className="mt-3"
            >
              Try again
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}
