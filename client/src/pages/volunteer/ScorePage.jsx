import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowDownRight, ArrowUpRight, Award, CircleHelp } from "lucide-react";
import api, { getApiError } from "../../api/client";
import Button from "../../components/Button";
import Card from "../../components/Card";
import EmptyState from "../../components/EmptyState";
import ErrorState from "../../components/ErrorState";
import PageHeader from "../../components/PageHeader";
import PageSeo from "../../components/PageSeo";
import ScoreRing from "../../components/ScoreRing";
import PageSkeleton from "../../components/PageSkeleton";

const reasons = { attended: "Event attended", noShow: "No-show" };

export default function ScorePage() {
  const [data, setData] = useState(null);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const load = useCallback(async () => {
    setStatus("loading");
    setError("");
    try {
      const response = await api.get("/me/score");
      setData(response.data);
      setStatus("ready");
    } catch (requestError) {
      setError(
        getApiError(requestError, "We couldn’t load your score history."),
      );
      setStatus("error");
    }
  }, []);
  useEffect(() => {
    void load();
  }, [load]);
  const completed = useMemo(
    () =>
      new Set(
        (data?.scoreEvents || [])
          .map((event) => event.applicationId?._id)
          .filter(Boolean),
      ).size,
    [data],
  );

  return (
    <div className="mx-auto max-w-4xl">
      <PageSeo
        title="Trust score"
        description="See your CrewUp trust score and why it changes."
      />
      <PageHeader
        eyebrow="Reliability, recognized"
        title="Your trust score"
        description="Your score reflects event attendance. Every change has a reason."
      />
      {status === "loading" && <PageSkeleton label="Loading score history" />}
      {status === "error" && (
        <ErrorState
          title="Couldn’t load your score"
          message={error}
          onRetry={load}
        />
      )}
      {status === "ready" && (
        <>
          <Card className="grid gap-5 p-5 sm:grid-cols-[auto_1fr] sm:items-center sm:p-7">
            <ScoreRing score={data.trustScore} />
            <div>
              <p className="text-sm font-semibold text-indigo-800 dark:text-indigo-200">
                Trust score
              </p>
              <p className="mt-1 text-2xl font-bold">
                {data.trustScore}{" "}
                <span className="text-base font-medium text-slate-500">
                  / 100
                </span>
              </p>
              <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600 dark:text-slate-300">
                Your score starts at 70. Attending a shift adds points; a
                no-show removes points. It stays between 0 and 100.
              </p>
              {completed < 3 && (
                <p className="mt-3 inline-flex min-h-7 items-center gap-1.5 rounded-full bg-amber-100 px-3 text-xs font-semibold text-amber-950 dark:bg-amber-300 dark:text-slate-950">
                  <Award size={15} aria-hidden="true" />
                  New · {completed} of 3 completed events
                </p>
              )}
            </div>
          </Card>
          <section className="mt-7">
            <div className="mb-4">
              <h2 className="text-xl font-bold">Score history</h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                A record of score changes returned by CrewUp.
              </p>
            </div>
            {data.scoreEvents.length === 0 && (
              <EmptyState
                title="No score changes yet"
                description="Attend an event to start building your score history."
              />
            )}
            {data.scoreEvents.length > 0 && (
              <ul className="grid gap-3">
                {data.scoreEvents.map((entry) => {
                  const positive = entry.delta > 0;
                  const event = entry.applicationId?.eventId;
                  const Icon = positive ? ArrowUpRight : ArrowDownRight;
                  return (
                    <li key={entry._id}>
                      <Card className="flex items-center justify-between gap-3 p-4 sm:p-5">
                        <div className="flex min-w-0 items-start gap-3">
                          <span
                            className={`mt-0.5 grid size-10 shrink-0 place-items-center rounded-full ${positive ? "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300" : "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300"}`}
                          >
                            <Icon size={20} aria-hidden="true" />
                          </span>
                          <div className="min-w-0">
                            <p className="truncate font-semibold">
                              {event?.title || "Community event"}
                            </p>
                            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                              {reasons[entry.reason] || "Score update"}
                              {event?.city ? ` · ${event.city}` : ""}
                            </p>
                            <p className="mt-1 text-xs text-slate-500">
                              {entry.createdAt
                                ? new Date(entry.createdAt).toLocaleDateString(
                                    "en-IN",
                                    {
                                      weekday: "short",
                                      day: "numeric",
                                      month: "short",
                                      year: "numeric",
                                      timeZone: "Asia/Kolkata",
                                    },
                                  )
                                : "Date unavailable"}
                            </p>
                          </div>
                        </div>
                        <span
                          className={`shrink-0 text-lg font-bold ${positive ? "text-green-800 dark:text-green-300" : "text-red-800 dark:text-red-300"}`}
                        >
                          {positive ? "+" : ""}
                          {entry.delta}
                        </span>
                      </Card>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
          <Card className="mt-6 p-5 sm:p-6">
            <h2 className="flex items-center gap-2 font-bold">
              <CircleHelp size={19} aria-hidden="true" />
              How scoring works
            </h2>
            <ul className="mt-3 grid gap-2 text-sm text-slate-700 dark:text-slate-200">
              <li className="flex justify-between gap-3">
                <span>Attend an event</span>
                <strong className="text-green-800 dark:text-green-300">
                  +3 points
                </strong>
              </li>
              <li className="flex justify-between gap-3">
                <span>No-show</span>
                <strong className="text-red-800 dark:text-red-300">
                  −20 points
                </strong>
              </li>
              <li>Score stays in the range 0 to 100.</li>
            </ul>
            <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
              Cancellations do not currently affect the score.
            </p>
          </Card>
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <Button variant="secondary" disabled>
              Appeal a score change
            </Button>
            <span className="text-sm text-slate-600 dark:text-slate-300">
              Coming soon
            </span>
          </div>
        </>
      )}
    </div>
  );
}
