import { useSyncExternalStore } from "react";

const KEY = "crewup-theme";
const choices = new Set(["light", "dark", "system"]);
const listeners = new Set();

function readPreference() {
  try {
    const stored = localStorage.getItem(KEY);
    return choices.has(stored) ? stored : "system";
  } catch {
    return "system";
  }
}

let preference = readPreference();
let mediaQuery;

function applyTheme(nextPreference) {
  const dark =
    nextPreference === "dark" ||
    (nextPreference === "system" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches);
  const resolved = dark ? "dark" : "light";
  const root = document.documentElement;
  root.classList.toggle("dark", dark);
  root.dataset.theme = resolved;
  root.style.colorScheme = resolved;
}

function notify() {
  listeners.forEach((listener) => listener());
}

function onSystemChange() {
  if (preference === "system") applyTheme(preference);
}

function onStorage(event) {
  if (event.key !== KEY && event.key !== null) return;
  const next = choices.has(event.newValue) ? event.newValue : "system";
  preference = next;
  applyTheme(preference);
  notify();
}

function subscribe(listener) {
  listeners.add(listener);
  if (listeners.size === 1 && typeof window !== "undefined") {
    mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    mediaQuery.addEventListener("change", onSystemChange);
    window.addEventListener("storage", onStorage);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && typeof window !== "undefined") {
      mediaQuery?.removeEventListener("change", onSystemChange);
      window.removeEventListener("storage", onStorage);
      mediaQuery = undefined;
    }
  };
}

function getSnapshot() {
  return preference;
}

function getServerSnapshot() {
  return "system";
}

function setThemePreference(next) {
  if (!choices.has(next)) return;
  preference = next;
  applyTheme(preference);
  try {
    localStorage.setItem(KEY, preference);
  } catch {
    // Keep the in-memory preference if browser storage is unavailable.
  }
  notify();
}

applyTheme(preference);

export default function useTheme() {
  const current = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );
  return { preference: current, setPreference: setThemePreference };
}
