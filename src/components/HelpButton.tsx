import { Link } from "@tanstack/react-router";

export function HelpButton() {
  return (
    <Link
      to="/help"
      preload="intent"
      aria-label="Help"
      className="ml-auto flex size-12 shrink-0 items-center justify-center rounded-full bg-surface-2 text-lg font-bold text-foreground"
    >
      ?
    </Link>
  );
}
