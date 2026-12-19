import { useEffect } from "react";

export default function PageSeo({ title, description }) {
  useEffect(() => {
    const previousTitle = document.title;
    const meta = document.querySelector('meta[name="description"]');
    const previousDescription = meta?.content;
    document.title = title
      ? `${title} · CrewUp`
      : "CrewUp — Work the events you love.";
    if (meta && description) meta.content = description;
    return () => {
      document.title = previousTitle;
      if (meta && previousDescription) meta.content = previousDescription;
    };
  }, [title, description]);
  return null;
}
