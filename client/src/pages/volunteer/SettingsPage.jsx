import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Monitor, Moon, Sun } from "lucide-react";
import { Tabs } from "@heroui/react";
import api, { getApiError } from "../../api/client";
import useAuth from "../../auth/useAuth";
import useTheme from "../../hooks/useTheme";
import Button from "../../components/Button";
import Card from "../../components/Card";
import ErrorState from "../../components/ErrorState";
import PageHeader from "../../components/PageHeader";
import PageSeo from "../../components/PageSeo";
import PageSkeleton from "../../components/PageSkeleton";

const options = [
  { id: "light", label: "Light", Icon: Sun, sample: "bg-white" },
  { id: "dark", label: "Dark", Icon: Moon, sample: "bg-slate-950" },
  {
    id: "system",
    label: "System",
    Icon: Monitor,
    sample: "bg-gradient-to-r from-white to-slate-950",
  },
];
const genderLabel = {
  woman: "Female",
  man: "Male",
  nonBinary: "Non-binary",
  preferNotToSay: "Prefer not to say",
};

function Detail({ label, value }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
        {label}
      </dt>
      <dd className="mt-1 break-words font-medium">{value || "Not added"}</dd>
    </div>
  );
}

export default function SettingsPage() {
  const { user, logout } = useAuth();
  const { preference, setPreference } = useTheme();
  const [profile, setProfile] = useState(null);
  const [state, setState] = useState("loading");
  const [error, setError] = useState("");
  const [tab, setTab] = useState("account");
  const load = useCallback(async () => {
    setState("loading");
    setError("");
    try {
      const response = await api.get("/me/profile");
      setProfile(response.data.profile);
      setState("ready");
    } catch (requestError) {
      setError(getApiError(requestError, "We couldn’t load account settings."));
      setState("error");
    }
  }, []);
  useEffect(() => {
    void load();
  }, [load]);
  const dob = profile?.dateOfBirth
    ? new Date(profile.dateOfBirth).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "UTC",
      })
    : "Not added";

  return (
    <div className="mx-auto max-w-4xl">
      <PageSeo
        title="Settings"
        description="Manage your CrewUp account and appearance settings."
      />
      <nav aria-label="Breadcrumb" className="mb-3">
        <Link
          to="/app/profile"
          className="min-h-11 inline-flex items-center text-sm font-semibold text-indigo-700 underline underline-offset-4 dark:text-indigo-300"
        >
          Profile
        </Link>
        <span className="mx-2 text-slate-400" aria-hidden="true">
          /
        </span>
        <span className="text-sm text-slate-600 dark:text-slate-300">
          Settings
        </span>
      </nav>
      <PageHeader
        title="Settings"
        description="Manage your account, appearance, and privacy preferences."
      />
      <Tabs
        selectedKey={tab}
        onSelectionChange={(key) => setTab(String(key))}
        className="w-full"
      >
        <Tabs.ListContainer>
          <Tabs.List
            aria-label="Settings categories"
            className="w-max min-w-full"
          >
            <Tabs.Tab id="account">
              Account
              <Tabs.Indicator />
            </Tabs.Tab>
            <Tabs.Tab id="appearance">
              Appearance
              <Tabs.Indicator />
            </Tabs.Tab>
            <Tabs.Tab id="security">
              Security
              <Tabs.Indicator />
            </Tabs.Tab>
            <Tabs.Tab id="notifications">
              Notifications
              <Tabs.Indicator />
            </Tabs.Tab>
            <Tabs.Tab id="privacy">
              Privacy
              <Tabs.Indicator />
            </Tabs.Tab>
            <Tabs.Tab id="danger">
              Danger zone
              <Tabs.Indicator />
            </Tabs.Tab>
          </Tabs.List>
        </Tabs.ListContainer>
        <Tabs.Panel id="account" className="pt-5">
          <section aria-labelledby="account-heading">
            <h2 id="account-heading" className="sr-only">
              Account
            </h2>
            {state === "loading" && <PageSkeleton label="Loading account" />}
            {state === "error" && (
              <ErrorState
                title="Couldn’t load account settings"
                message={error}
                onRetry={load}
              />
            )}
            {state === "ready" && (
              <Card className="p-5 sm:p-6">
                <dl className="grid gap-5 sm:grid-cols-2">
                  <Detail label="Name" value={profile.name} />
                  <Detail label="Email (read only)" value={user.email} />
                  <Detail label="Mobile" value={profile.mobile} />
                  <Detail label="City" value={profile.city} />
                  {user.role === "volunteer" && (
                    <>
                      <Detail
                        label="Gender"
                        value={genderLabel[profile.gender]}
                      />
                      <Detail label="Date of birth (read only)" value={dob} />
                    </>
                  )}
                  <Detail
                    label="Sign-in method"
                    value="Provider details unavailable"
                  />
                </dl>
                <p className="mt-5 text-sm text-slate-600 dark:text-slate-300">
                  Update your profile details, including your mobile number and
                  city, from Profile.
                </p>
                <Link
                  to="/app/profile"
                  className="mt-2 inline-flex min-h-11 items-center font-semibold text-indigo-700 underline underline-offset-4 dark:text-indigo-300"
                >
                  Edit profile
                </Link>
              </Card>
            )}
          </section>
        </Tabs.Panel>
        <Tabs.Panel id="appearance" className="pt-5">
          <section aria-labelledby="appearance-heading">
            <h2 id="appearance-heading" className="text-lg font-bold">
              Appearance
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Choose how CrewUp looks on this device.
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {options.map(({ id, label, Icon, sample }) => (
                <button
                  type="button"
                  key={id}
                  aria-pressed={preference === id}
                  onClick={() => setPreference(id)}
                  className={`min-h-32 rounded-xl border p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700 ${preference === id ? "border-indigo-700 bg-indigo-50 ring-2 ring-indigo-200 dark:border-indigo-400 dark:bg-indigo-950 dark:ring-indigo-900" : "border-slate-200 bg-white hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800"}`}
                >
                  <span
                    className={`mb-4 block h-10 rounded-lg border border-slate-300 ${sample} dark:border-slate-600`}
                  />
                  <span className="flex items-center gap-2 font-semibold">
                    <Icon size={18} aria-hidden="true" />
                    {label}
                    {preference === id && (
                      <span className="ml-auto text-xs text-indigo-800 dark:text-indigo-200">
                        Selected
                      </span>
                    )}
                  </span>
                </button>
              ))}
            </div>
          </section>
        </Tabs.Panel>
        <Tabs.Panel id="security" className="pt-5">
          <section className="grid gap-4">
            <Card className="p-5 sm:p-6">
              <h2 className="text-lg font-bold">Sign-in and security</h2>
              <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
                Password changes and connected-account management are not
                available yet.
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <Button disabled variant="secondary">
                  Change password
                </Button>
                <span className="text-sm text-slate-500">Coming soon</span>
              </div>
              <p className="mt-4 text-sm text-slate-600 dark:text-slate-300">
                Sign-in provider status is not included in the account API.
              </p>
            </Card>
            <Card className="flex flex-wrap items-center justify-between gap-3 p-5 sm:p-6">
              <div>
                <h2 className="font-bold">Sign out</h2>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                  Sign out of CrewUp on this device.
                </p>
              </div>
              <Button variant="secondary" onPress={logout}>
                Log out
              </Button>
            </Card>
          </section>
        </Tabs.Panel>
        <Tabs.Panel id="notifications" className="pt-5">
          <Card className="p-5 sm:p-6">
            <h2 className="text-lg font-bold">Email notifications</h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Notification preferences are not available yet.
            </p>
            <div className="mt-5 grid gap-4">
              {["Application updates", "Shift reminders"].map((label) => (
                <label
                  key={label}
                  className="flex items-center justify-between gap-4 text-sm"
                >
                  <span>{label}</span>
                  <input
                    type="checkbox"
                    disabled
                    aria-label={`${label}, coming soon`}
                    className="size-5 accent-indigo-700"
                  />
                </label>
              ))}
            </div>
            <p className="mt-4 text-xs font-semibold text-slate-500">
              Coming soon
            </p>
          </Card>
        </Tabs.Panel>
        <Tabs.Panel id="privacy" className="pt-5">
          <Card className="p-5 sm:p-6">
            <h2 className="text-lg font-bold">
              Profile information for organizers
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              The organizer application screen displays your name and
              application status. The current applicant API response also
              contains your email address, though the screen does not display
              it.
            </p>
            <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
              Profile photo, skills, and trust score are not currently included
              in that applicant response.
            </p>
            <Link
              to="/privacy"
              className="mt-3 inline-flex min-h-11 items-center font-semibold text-indigo-700 underline underline-offset-4 dark:text-indigo-300"
            >
              Read the Privacy page
            </Link>
            <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-slate-200 pt-4 dark:border-slate-700">
              <Button disabled variant="secondary">
                Download my data
              </Button>
              <span className="text-sm text-slate-500">Coming soon</span>
            </div>
          </Card>
        </Tabs.Panel>
        <Tabs.Panel id="danger" className="pt-5">
          <Card className="border-red-200 p-5 sm:p-6 dark:border-red-900">
            <h2 className="text-lg font-bold text-red-800 dark:text-red-300">
              Danger zone
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
              Account deletion is not available yet. No changes will be made to
              your account from this screen.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <Button disabled variant="danger">
                Delete account
              </Button>
              <span className="text-sm text-slate-500">Coming soon</span>
            </div>
          </Card>
        </Tabs.Panel>
      </Tabs>
    </div>
  );
}
