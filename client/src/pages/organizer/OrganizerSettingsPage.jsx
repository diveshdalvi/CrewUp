import { useState } from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { Tabs } from "@heroui/react";
import useAuth from "../../auth/useAuth";
import useTheme from "../../hooks/useTheme";
import Button from "../../components/Button";
import Card from "../../components/Card";
import PageHeader from "../../components/PageHeader";

const themes = [
  { id: "light", label: "Light", Icon: Sun, sample: "bg-white" },
  { id: "dark", label: "Dark", Icon: Moon, sample: "bg-slate-950" },
  {
    id: "system",
    label: "System",
    Icon: Monitor,
    sample: "bg-gradient-to-r from-white to-slate-950",
  },
];

export default function OrganizerSettingsPage() {
  const { logout } = useAuth();
  const { preference, setPreference } = useTheme();
  const [tab, setTab] = useState("organization");
  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader
        title="Settings"
        description="Manage your organizer workspace and appearance."
      />
      <Tabs
        selectedKey={tab}
        onSelectionChange={(key) => setTab(String(key))}
        className="mt-5 w-full"
      >
        <Tabs.ListContainer>
          <Tabs.List aria-label="Organizer settings">
            <Tabs.Tab id="organization">
              Organization
              <Tabs.Indicator />
            </Tabs.Tab>
            <Tabs.Tab id="appearance">
              Appearance
              <Tabs.Indicator />
            </Tabs.Tab>
            <Tabs.Tab id="account">
              Account
              <Tabs.Indicator />
            </Tabs.Tab>
          </Tabs.List>
        </Tabs.ListContainer>
        <Tabs.Panel id="organization" className="pt-5">
          <Card className="p-5 sm:p-6">
            <h2 className="text-lg font-bold">Organization details</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
              Organization name, description, contact email, and logo cannot be
              saved: this app currently has no organization settings endpoint or
              organization profile model.
            </p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {[
                "Organization name",
                "Contact email",
                "Description",
                "Logo",
              ].map((label) => (
                <label
                  key={label}
                  className="grid gap-1.5 text-sm font-semibold text-slate-600 dark:text-slate-300"
                >
                  {label}
                  <input
                    disabled
                    aria-label={`${label}, coming soon`}
                    placeholder="Coming soon"
                    className="min-h-11 rounded-lg border border-slate-200 bg-slate-100 px-3 text-sm dark:border-slate-700 dark:bg-slate-800"
                  />
                </label>
              ))}
            </div>
            <p className="mt-4 text-xs font-semibold text-slate-500">
              Coming soon · no values are being stored
            </p>
          </Card>
        </Tabs.Panel>
        <Tabs.Panel id="appearance" className="pt-5">
          <section aria-labelledby="organizer-appearance-heading">
            <h2 id="organizer-appearance-heading" className="text-lg font-bold">
              Appearance
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Choose a theme for this device.
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {themes.map(({ id, label, Icon, sample }) => (
                <button
                  type="button"
                  key={id}
                  aria-pressed={preference === id}
                  onClick={() => setPreference(id)}
                  className={`min-h-32 rounded-xl border p-4 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700 ${preference === id ? "border-indigo-700 bg-indigo-50 ring-2 ring-indigo-200 dark:border-indigo-400 dark:bg-indigo-950 dark:ring-indigo-900" : "border-slate-200 bg-white hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800"}`}
                >
                  <span
                    className={`mb-4 block h-10 rounded-lg border border-slate-300 ${sample} dark:border-slate-600`}
                  />
                  <span className="flex items-center gap-2 font-semibold">
                    <Icon size={18} aria-hidden="true" />
                    {label}
                    {preference === id && (
                      <span className="ml-auto text-xs">Selected</span>
                    )}
                  </span>
                </button>
              ))}
            </div>
          </section>
        </Tabs.Panel>
        <Tabs.Panel id="account" className="pt-5">
          <Card className="flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6">
            <div>
              <h2 className="text-lg font-bold">Sign out</h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                End your CrewUp session on this device.
              </p>
            </div>
            <Button variant="secondary" onPress={logout}>
              Log out
            </Button>
          </Card>
        </Tabs.Panel>
      </Tabs>
    </div>
  );
}
