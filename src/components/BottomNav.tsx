import { Link, useRouterState } from "@tanstack/react-router";
import { Home, Sparkles, ShieldCheck, User } from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { to: "/", icon: Home, label: "Now" },
  { to: "/activities", icon: Sparkles, label: "Do" },
  { to: "/support", icon: ShieldCheck, label: "Support" },
  { to: "/profile", icon: User, label: "You" },
] as const;

export function BottomNav() {
  const path = useRouterState({ select: (s) => s.location.pathname });

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 mx-auto flex w-full max-w-md justify-around border-t border-border bg-background/90 px-3 pt-3 pb-5 backdrop-blur-md">
      {items.map(({ to, icon: Icon, label }) => {
        const active = path === to;
        return (
          <Link
            preload="intent"
            key={to}
            to={to}
            className={cn(
              "flex min-h-12 flex-col items-center justify-center gap-1 rounded-xl px-4 py-2 text-sm font-medium",
              active ? "text-primary" : "text-muted-foreground",
            )}
          >
            <Icon className="size-6" />
            {label}
          </Link>
        );
      })}
    </nav>
  );

}
