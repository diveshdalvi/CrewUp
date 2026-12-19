import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { Link, useParams } from "react-router-dom";
import { Camera, X } from "lucide-react";
import { Drawer } from "@heroui/react";
import api, { getApiError } from "../../api/client";
import Badge from "../../components/Badge";
import Button from "../../components/Button";
import Card from "../../components/Card";
import ErrorState from "../../components/ErrorState";
import Input from "../../components/Input";
import PageSkeleton from "../../components/PageSkeleton";

const Scanner = lazy(() =>
  import("@yudiel/react-qr-scanner").then((module) => ({
    default: module.Scanner,
  })),
);

export default function CheckInPage() {
  const { eventId } = useParams();
  const [event, setEvent] = useState(null);
  const [applications, setApplications] = useState([]);
  const [code, setCode] = useState("");
  const [codeError, setCodeError] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const [checking, setChecking] = useState(false);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [scannerPaused, setScannerPaused] = useState(false);
  const [scanResult, setScanResult] = useState(null);
  const [recent, setRecent] = useState([]);
  const [attendeeQuery, setAttendeeQuery] = useState("");
  const [updatingId, setUpdatingId] = useState("");
  const attemptedCodes = useRef(new Set());
  const checkingRef = useRef(false);
  const scannerPausedRef = useRef(false);

  const load = useCallback(async () => {
    setStatus("loading");
    setError("");
    try {
      const [response, applicationResponse] = await Promise.all([
        api.get(`/events/${eventId}`),
        api.get(`/events/${eventId}/applications`),
      ]);
      setEvent(response.data.event);
      setApplications(applicationResponse.data.applications || []);
      setStatus("ready");
    } catch (requestError) {
      attemptedCodes.current.delete(normalized);
      setError(getApiError(requestError, "We couldn’t load this event."));
      setStatus("error");
    }
  }, [eventId]);

  useEffect(() => {
    void Promise.resolve().then(load);
  }, [load]);

  async function checkInCode(rawCode) {
    const normalized = rawCode.trim().toUpperCase();
    if (!/^[A-F0-9]{8}$/.test(normalized)) {
      return { ok: false, message: "Enter a valid 8-character check-in code." };
    }
    if (attemptedCodes.current.has(normalized)) {
      return {
        ok: false,
        message: "This code has already been submitted on this page.",
      };
    }
    if (checkingRef.current)
      return { ok: false, message: "A check-in is already in progress." };
    const applicant = applications.find(
      (item) => item.checkInCode === normalized,
    );

    attemptedCodes.current.add(normalized);
    checkingRef.current = true;
    setChecking(true);
    setCodeError("");
    setError("");
    setMessage("");
    try {
      const response = await api.post(`/events/${eventId}/checkin`, {
        code: normalized,
      });
      const resultMessage = `Checked in successfully. ${applicant?.volunteerId?.name || "The volunteer"} attended.`;
      setApplications((current) =>
        current.map((item) =>
          item._id === response.data.application._id
            ? {
                ...item,
                ...response.data.application,
                volunteerId: item.volunteerId,
              }
            : item,
        ),
      );
      setRecent((current) =>
        [
          {
            id: response.data.application._id,
            name: applicant?.volunteerId?.name || "Volunteer",
            at: new Date(),
            ok: true,
            message: resultMessage,
          },
          ...current,
        ].slice(0, 5),
      );
      setMessage(resultMessage);
      return { ok: true, message: resultMessage };
    } catch (requestError) {
      const errorMessage = getApiError(
        requestError,
        "We couldn’t check in this volunteer.",
      );
      setRecent((current) =>
        [
          {
            id: `${Date.now()}-${normalized}`,
            name: applicant?.volunteerId?.name || "Unmatched code",
            at: new Date(),
            ok: false,
            message: errorMessage,
          },
          ...current,
        ].slice(0, 5),
      );
      setError(errorMessage);
      return { ok: false, message: errorMessage };
    } finally {
      checkingRef.current = false;
      setChecking(false);
    }
  }

  async function markNoShow(application) {
    const name = application.volunteerId?.name || "this volunteer";
    if (
      !window.confirm(
        `Mark ${name} as a no-show? This will reduce their trust score by 20.`,
      )
    )
      return;
    setUpdatingId(application._id);
    setError("");
    try {
      const response = await api.post(
        `/applications/${application._id}/no-show`,
      );
      setApplications((current) =>
        current.map((item) =>
          item._id === application._id
            ? {
                ...item,
                ...response.data.application,
                volunteerId: item.volunteerId,
              }
            : item,
        ),
      );
    } catch (requestError) {
      setError(
        getApiError(
          requestError,
          "We couldn’t mark this volunteer as a no-show.",
        ),
      );
    } finally {
      setUpdatingId("");
    }
  }

  const accepted = applications.filter((item) =>
    ["accepted", "attended", "noShow"].includes(item.status),
  ).length;
  const checkedIn = applications.filter(
    (item) => item.status === "attended",
  ).length;
  const remaining = applications.filter(
    (item) => item.status === "accepted",
  ).length;
  const attendees = applications.filter(
    (item) =>
      ["accepted", "attended", "noShow"].includes(item.status) &&
      (item.volunteerId?.name || "")
        .toLowerCase()
        .includes(attendeeQuery.trim().toLowerCase()),
  );

  async function submit(eventSubmit) {
    eventSubmit.preventDefault();
    const result = await checkInCode(code);
    if (result.ok) setCode("");
    else if (!/^[A-F0-9]{8}$/i.test(code.trim())) setCodeError(result.message);
    else setError(result.message);
  }

  async function onScan(detectedCodes) {
    const scannedCode = detectedCodes?.[0]?.rawValue;
    if (!scannedCode || scannerPausedRef.current) return;
    scannerPausedRef.current = true;
    setScannerPaused(true);
    const result = await checkInCode(scannedCode);
    setScanResult(result);
  }

  function closeScanner() {
    setScannerOpen(false);
    setScannerPaused(false);
    scannerPausedRef.current = false;
    setScanResult(null);
  }

  function scanAnother() {
    setScanResult(null);
    scannerPausedRef.current = false;
    setScannerPaused(false);
  }

  if (status === "loading") return <PageSkeleton label="Loading check-in" />;
  if (status === "error")
    return (
      <ErrorState
        title="Couldn’t load check-in"
        message={error}
        onRetry={load}
      />
    );

  return (
    <div className="mx-auto max-w-2xl">
      <Link
        to={`/org/events/${eventId}/applicants`}
        className="inline-flex min-h-11 items-center text-sm font-bold text-crewup"
      >
        ← Applicants
      </Link>
      <p className="mt-3 text-sm font-bold uppercase tracking-[0.12em] text-crewup">
        Event check-in
      </p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950">
        {event.title}
      </h1>
      <div className="mt-5 grid grid-cols-3 gap-3">
        {[
          ["Accepted", accepted],
          ["Checked in", checkedIn],
          ["Remaining", remaining],
        ].map(([label, value]) => (
          <Card key={label} className="p-4">
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 sm:text-sm">
              {label}
            </p>
            <p className="mt-2 text-2xl font-bold">{value}</p>
          </Card>
        ))}
      </div>
      <Card className="mt-5 p-5 sm:p-7">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <Badge status="open">Ready</Badge>
            <p className="text-sm text-slate-600">
              Scan a volunteer’s QR code or enter their code.
            </p>
          </div>
          <Button
            type="button"
            variant="secondary"
            onClick={() => {
              setScannerOpen(true);
              setScanResult(null);
            }}
            className="w-full sm:w-auto"
          >
            <Camera size={17} />
            Scan QR
          </Button>
        </div>
        <form className="mt-6 grid gap-4" onSubmit={submit} noValidate>
          <Input
            id="check-in-code"
            label="Check-in code"
            value={code}
            onChange={(inputEvent) => {
              setCode(inputEvent.target.value);
              setCodeError("");
              setError("");
              setMessage("");
            }}
            error={codeError}
            autoComplete="off"
            maxLength={8}
            placeholder="A1B2C3D4"
          />
          {error && (
            <p
              className="rounded-lg bg-red-50 p-3 text-sm text-red-800 dark:bg-red-950 dark:text-red-100"
              role="alert"
            >
              {error}
            </p>
          )}
          {message && (
            <p
              className="rounded-lg bg-green-50 p-3 text-sm font-semibold text-green-900 dark:bg-green-950 dark:text-green-100"
              role="status"
            >
              {message}
            </p>
          )}
          <Button
            type="submit"
            disabled={checking}
            className="w-full sm:w-auto"
          >
            {checking ? "Checking in…" : "Check in volunteer"}
          </Button>
        </form>
      </Card>
      <section className="mt-7" aria-labelledby="attendees-heading">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="attendees-heading" className="text-xl font-bold">
              Attendee list
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Accepted volunteers, check-ins and no-shows.
            </p>
          </div>
          <div className="w-full sm:w-72">
            <Input
              id="attendee-search"
              label="Search attendees"
              value={attendeeQuery}
              onChange={(change) => setAttendeeQuery(change.target.value)}
              placeholder="Volunteer name"
            />
          </div>
        </div>
        <div className="mt-4 grid gap-3">
          {attendees.length === 0 ? (
            <Card className="p-5">
              <p className="text-sm text-slate-600 dark:text-slate-300">
                {applications.some((item) =>
                  ["accepted", "attended", "noShow"].includes(item.status),
                )
                  ? "No attendees match this search."
                  : "No accepted volunteers yet."}
              </p>
            </Card>
          ) : (
            attendees.map((application) => (
              <Card
                key={application._id}
                className="flex flex-wrap items-center justify-between gap-3 p-4"
              >
                <div>
                  <p className="font-semibold">
                    {application.volunteerId?.name || "Volunteer"}
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-2">
                    <Badge status={application.status} />
                    {application.checkedInAt && (
                      <span className="text-xs text-slate-500">
                        Checked in{" "}
                        {new Date(application.checkedInAt).toLocaleTimeString(
                          "en-IN",
                          { hour: "numeric", minute: "2-digit" },
                        )}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {application.status === "accepted" && (
                    <>
                      <Button
                        variant="secondary"
                        disabled={!application.checkInCode || checking}
                        onPress={async () => {
                          const result = await checkInCode(
                            application.checkInCode,
                          );
                          if (result.ok) setMessage(result.message);
                        }}
                      >
                        Check in
                      </Button>
                      <Button
                        variant="danger"
                        disabled={updatingId === application._id}
                        onPress={() => markNoShow(application)}
                      >
                        {updatingId === application._id
                          ? "Saving…"
                          : "Mark no-show"}
                      </Button>
                    </>
                  )}
                </div>
              </Card>
            ))
          )}
        </div>
      </section>
      {recent.length > 0 && (
        <section className="mt-7" aria-labelledby="recent-scans-heading">
          <h2 id="recent-scans-heading" className="text-lg font-bold">
            Recent scans
          </h2>
          <ol className="mt-3 grid gap-2">
            {recent.map((item) => (
              <li
                key={item.id}
                className={`rounded-lg border p-3 text-sm ${item.ok ? "border-green-200 bg-green-50 text-green-900 dark:border-green-900 dark:bg-green-950 dark:text-green-100" : "border-red-200 bg-red-50 text-red-900 dark:border-red-900 dark:bg-red-950 dark:text-red-100"}`}
              >
                <span className="font-semibold">
                  {item.ok ? "Checked in" : "Not checked in"} · {item.name}
                </span>
                <span className="ml-2 text-xs">
                  {item.at.toLocaleTimeString("en-IN", {
                    hour: "numeric",
                    minute: "2-digit",
                  })}
                </span>
                <p className="mt-1">{item.message}</p>
              </li>
            ))}
          </ol>
        </section>
      )}
      <Drawer>
        <Drawer.Backdrop
          isOpen={scannerOpen}
          onOpenChange={(open) => {
            if (!open) closeScanner();
          }}
        >
          <Drawer.Content
            placement="bottom"
            className="items-end sm:items-center sm:p-4"
          >
            <Drawer.Dialog
              aria-labelledby="scan-dialog-title"
              className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-t-2xl bg-white p-5 shadow-2xl dark:bg-slate-900 sm:rounded-2xl sm:p-6"
            >
              <Drawer.Header className="flex items-start justify-between gap-4 p-0">
                <div>
                  <Drawer.Heading
                    id="scan-dialog-title"
                    className="text-xl font-bold text-slate-950 dark:text-white"
                  >
                    Scan volunteer QR code
                  </Drawer.Heading>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                    Point the camera at the check-in QR code.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={closeScanner}
                  className="flex size-11 shrink-0 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                  aria-label="Close QR scanner"
                >
                  <X size={20} />
                </button>
              </Drawer.Header>
              <Drawer.Body className="p-0">
                <div className="mt-5 overflow-hidden rounded-xl bg-slate-950">
                  {!scannerPaused && (
                    <Suspense
                      fallback={
                        <div className="grid aspect-square place-items-center px-6 text-center text-sm text-white">
                          Preparing camera…
                        </div>
                      }
                    >
                      <Scanner
                        onScan={onScan}
                        onError={(scanError) => {
                          setScanResult({
                            ok: false,
                            message:
                              scanError?.message ||
                              "The camera could not start.",
                          });
                          scannerPausedRef.current = true;
                          setScannerPaused(true);
                        }}
                        paused={scannerPaused || checking}
                        allowMultiple={false}
                        constraints={{ facingMode: "environment" }}
                        formats={["qr_code"]}
                        sound={false}
                        styles={{
                          container: { width: "100%", aspectRatio: "1 / 1" },
                          video: { objectFit: "cover" },
                        }}
                      />
                    </Suspense>
                  )}
                  {scannerPaused && !scanResult && (
                    <div className="grid aspect-square place-items-center px-6 text-center text-sm text-white">
                      Checking code…
                    </div>
                  )}
                </div>
                {scanResult && (
                  <div
                    className={`mt-4 rounded-lg p-4 text-sm leading-6 ${scanResult.ok ? "bg-green-50 text-green-900" : "bg-red-50 text-red-900"}`}
                    role={scanResult.ok ? "status" : "alert"}
                  >
                    <p>{scanResult.message}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {!scanResult.ok && (
                        <Button
                          type="button"
                          variant="secondary"
                          onClick={scanAnother}
                        >
                          Scan another code
                        </Button>
                      )}
                      <Button type="button" onClick={closeScanner}>
                        {scanResult.ok ? "Done" : "Close scanner"}
                      </Button>
                    </div>
                  </div>
                )}
                {!scanResult && (
                  <p className="mt-4 text-center text-xs text-slate-500">
                    Camera access is needed to scan. You can close this dialog
                    and enter a code manually.
                  </p>
                )}
              </Drawer.Body>
            </Drawer.Dialog>
          </Drawer.Content>
        </Drawer.Backdrop>
      </Drawer>
    </div>
  );
}
