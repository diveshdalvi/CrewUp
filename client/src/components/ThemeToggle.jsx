import { Monitor, Moon, Sun } from "lucide-react";
import { Button as HeroButton } from "@heroui/react";
import useTheme from "../hooks/useTheme";

const options = [
  { value: "light", label: "Light theme", Icon: Sun },
  { value: "dark", label: "Dark theme", Icon: Moon },
  { value: "system", label: "Use system theme", Icon: Monitor },
];

export default function ThemeToggle() {
  const { preference, setPreference } = useTheme();
  const current =
    options.find((option) => option.value === preference) || options[2];
  const next = options[(options.indexOf(current) + 1) % options.length];
  const Icon = current.Icon;
  return (
    <HeroButton
      type="button"
      variant="outline"
      isIconOnly
      aria-label={`${current.label}. Switch to ${next.label.toLowerCase()}`}
      title={current.label}
      onPress={() => setPreference(next.value)}
      className="min-h-11 min-w-11 rounded-lg border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
    >
      <Icon size={19} aria-hidden="true" />
    </HeroButton>
  );
}
