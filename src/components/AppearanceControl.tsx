import { useEffect, useState } from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { type Appearance, getAppearance, setAppearance } from "@/lib/appearance";
import { cn } from "@/lib/utils";

const OPTIONS: { v: Appearance; label: string; icon: typeof Sun }[] = [
  { v: "light", label: "Light", icon: Sun },
  { v: "dark", label: "Dark", icon: Moon },
  { v: "system", label: "System", icon: Monitor },
];

export function AppearanceControl() {
  const [value, setValue] = useState<Appearance | null>(null);
  useEffect(() => setValue(getAppearance()), []);

  return (
    <div className="rounded-2xl bg-surface p-4">
      <p className="mb-3 text-sm font-medium">Appearance</p>
      <div role="radiogroup" aria-label="Appearance" className="grid grid-cols-3 gap-2">
        {OPTIONS.map(({ v, label, icon: Icon }) => {
          const on = value === v;
          return (
            <button
              key={v}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => {
                setAppearance(v);
                setValue(v);
              }}
              className={cn(
                "flex min-h-12 flex-col items-center justify-center gap-1 rounded-xl border text-xs font-semibold transition-colors",
                on
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-surface-2 text-foreground",
              )}
            >
              <Icon className="size-4" />
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
