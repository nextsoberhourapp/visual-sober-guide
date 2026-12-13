import { Link, useRouter } from "@tanstack/react-router";
import {
  ArrowLeft,
  Camera,
  ChevronDown,
  Clock,
  Loader2,
  ShieldCheck,
  Sparkles,
  Square,
  UserRound,
  Users,
  Volume2,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { Suspense, lazy, useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
// Rendered at 32 CSS px, so a small variant keeps the app shell light.
import appLogo from "@/assets/logo.png";

import type { WhyTag } from "@/lib/profile";

import { fileToSmallDataUrl } from "@/lib/photo";
import { HelpButton } from "@/components/HelpButton";
import { isCalmCard } from "@/lib/calm-card";

/**
 * A photo, or the calm NSH teal card (gradient + icon) when no photo truly fits.
 * Rule: no picture is better than a wrong picture.
 */
export function Pic({
  src,
  className,
  icon,
  alt = "",
  loading = "lazy",
  fetchPriority,
  width,
  height,
}: {
  src: string | undefined;
  className?: string;
  icon?: LucideIcon | undefined;
  alt?: string;
  loading?: "lazy" | "eager";
  fetchPriority?: "high" | "auto";
  width?: number;
  height?: number;
}) {
  const Icon = icon ?? Sparkles;
  if (isCalmCard(src)) {
    return (
      <div
        role={alt ? "img" : undefined}
        aria-label={alt || undefined}
        aria-hidden={alt ? undefined : true}
        data-calm-card=""
        className={cn("grad-calm flex items-center justify-center text-primary-foreground", className)}
      >
        <Icon className="size-10 opacity-80" />
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      width={width}
      height={height}
      loading={loading}
      fetchPriority={fetchPriority}
      decoding="async"
      className={className}
    />
  );
}

const whyIcons: Record<WhyTag["kind"], LucideIcon> = {
  time: Clock,
  trigger: ShieldCheck,
  energy: Zap,
  social: Users,
};

export function Screen({ children }: { children: ReactNode }) {
  return <main className="mx-auto min-h-screen w-full max-w-md pb-28">{children}</main>;
}

/** Small brand mark shown at the top of every screen. */
export function AppLogo({ className }: { className?: string }) {
  return (
    <img
      src={appLogo}
      alt="Next Sober Hour"
      width={44}
      height={44}
      decoding="async"
      className={cn("size-11 shrink-0 rounded-full bg-white/95 p-0.5 object-contain", className)}
    />
  );
}


export function TopBar({
  title,
  back = "/",
  help = false,
}: {
  title: string;
  back?: string;
  help?: boolean;
}) {
  const router = useRouter();

  return (
    <header className="sticky top-0 z-30 flex items-center gap-2.5 bg-background/85 px-5 py-4 backdrop-blur-md">
      <Link
        preload="intent"
        to={back}
        aria-label="Go back"
        onClick={(e) => {
          // Prefer real history back so the user returns where they came from;
          // fall back to the `back` link when there is no in-app history.
          if (typeof window !== "undefined" && window.history.length > 1) {
            e.preventDefault();
            router.history.back();
          }
        }}
        className="flex size-12 items-center justify-center rounded-full bg-surface-2 text-foreground"
      >
        <ArrowLeft className="size-5" />
      </Link>
      <AppLogo />
      <h1 className="min-w-0 truncate text-lg font-semibold">{title}</h1>
      {help ? <HelpButton /> : null}
    </header>

  );
}

/**
 * Friendly centered loading notice. It only appears once the wait passes
 * ~1s, so quick loads never flash a message.
 */
export function LoadingMessage({
  message = "Finding something great for you…",
  delayMs = 900,
}: {
  message?: string;
  delayMs?: number;
}) {
  const [show, setShow] = useState(delayMs === 0);

  useEffect(() => {
    if (delayMs === 0) return;
    const t = setTimeout(() => setShow(true), delayMs);
    return () => clearTimeout(t);
  }, [delayMs]);

  if (!show) return <div className="py-12" aria-hidden />;

  return (
    <div className="flex flex-col items-center justify-center gap-4 px-5 py-12 text-center">
      <span className="flex size-14 items-center justify-center rounded-full bg-surface">
        <Loader2 className="size-7 animate-spin text-primary" />
      </span>
      <p className="max-w-sm text-lg leading-relaxed text-muted-foreground">{message}</p>
    </div>
  );
}


export function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex items-end justify-between px-4 pt-8 pb-2.5">
      <h2 className="text-[11px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
        {children}
      </h2>
      {action}
    </div>
  );
}

/** Compact image row item: small thumbnail + title, for secondary destinations. */
export function ListCard({
  to,
  search,
  image,
  title,
  caption,
  icon,
}: {
  to: string;
  search?: Record<string, unknown>;
  image: string;
  title: string;
  caption?: string;
  icon?: LucideIcon;
}) {
  return (
    <Link
      preload="intent"
      to={to as never}
      search={search as never}
      className="flex min-h-[4.5rem] items-center gap-3 rounded-2xl bg-surface p-3 transition-transform duration-200 active:scale-[0.99]"

    >
      <Pic
        src={image}
        width={52}
        height={52}
        icon={icon}
        className="photo-lift size-[3.25rem] shrink-0 rounded-xl object-cover"
      />
      <span className="min-w-0">
        <span className="block truncate text-base font-semibold">{title}</span>
        {caption ? (
          <span className="block truncate text-sm text-muted-foreground">{caption}</span>
        ) : null}
      </span>
    </Link>
  );
}


type PhotoCardProps = {
  /** Router history state, e.g. a scoped free pass. */
  state?: Record<string, string>;
  to: string;
  search?: Record<string, unknown>;
  image: string;
  title: string;
  caption?: string;
  icon?: LucideIcon;
  tall?: boolean;
  className?: string;
  scrimClass?: string;
  /** Set on the first above-the-fold card so it isn't deferred. */
  priority?: boolean;
  /** Put title and caption on a solid strip below the photo (no scrim). */
  captionBelow?: boolean;
};

export function PhotoCard({
  to,
  search,
  state,
  image,
  title,
  caption,
  icon: Icon,
  tall,
  className,
  scrimClass = "scrim",
  priority,
  captionBelow = false,
}: PhotoCardProps) {
  if (captionBelow) {
    return (
      <Link
        preload="intent"
        to={to as never}
        search={search as never}
        {...(state ? { state: state as never } : {})}
        className={cn(
          "group flex h-full flex-col overflow-hidden rounded-2xl bg-surface shadow-soft",
          className,
        )}
      >
        <div className={cn("relative w-full overflow-hidden", tall ? "aspect-[3/4]" : "aspect-square")}>
          <Pic
            src={image}
            icon={Icon}
            loading={priority ? "eager" : "lazy"}
            fetchPriority={priority ? "high" : "auto"}
            className="absolute inset-0 size-full object-cover transition-transform duration-500 group-active:scale-[1.02]"
          />
          {Icon ? (
            <span className="absolute top-3 left-3 flex size-11 items-center justify-center rounded-full bg-background/55 backdrop-blur-sm">
              <Icon className="size-5 text-primary" />
            </span>
          ) : null}
        </div>
        <div className="flex-1 bg-surface p-3.5">
          <p className="text-base leading-snug font-semibold text-foreground">{title}</p>
          {caption ? <p className="mt-1 text-sm leading-snug text-muted-foreground">{caption}</p> : null}
        </div>
      </Link>
    );
  }
  return (
    <Link
      preload="intent"
      to={to as never}
      search={search as never}
      {...(state ? { state: state as never } : {})}
      className={cn(
        "group relative block overflow-hidden rounded-2xl shadow-soft",
        tall ? "aspect-[3/4]" : "aspect-square",
        className,
      )}
    >
      <Pic
        src={image}
        icon={Icon}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        className="absolute inset-0 size-full object-cover transition-transform duration-500 group-active:scale-[1.02]"
      />
      <div className={cn("absolute inset-0", scrimClass)} />
      {Icon ? (
        <span className="absolute top-3 left-3 flex size-11 items-center justify-center rounded-full bg-background/55 backdrop-blur-sm">
          <Icon className="size-5 text-primary" />
        </span>
      ) : null}
      <div className="absolute inset-x-0 bottom-0 p-3.5">
        <p className="text-base leading-tight font-semibold">{title}</p>
        {caption ? <p className="mt-0.5 text-sm text-muted-foreground">{caption}</p> : null}
      </div>

    </Link>
  );
}

export function IconTile({
  to,
  search,
  icon: Icon,
  label,
  tone = "calm",
}: {
  to: string;
  search?: Record<string, unknown>;
  icon: LucideIcon;
  label: string;
  tone?: "calm" | "warm" | "plain";
}) {
  return (
    <Link
      preload="intent"
      to={to as never}
      search={search as never}
      className="flex min-h-[6.5rem] flex-col items-center justify-center gap-2 rounded-2xl bg-surface p-2.5 text-center"
    >
      <span
        className={cn(
          "flex size-12 items-center justify-center rounded-full",
          tone === "calm" && "grad-calm text-primary-foreground",
          tone === "warm" && "grad-warm text-accent-foreground",
          tone === "plain" && "bg-surface-2 text-foreground",
        )}
      >
        <Icon className="size-6" />
      </span>
      <span className="text-sm leading-tight font-medium">{label}</span>
    </Link>
  );
}


export function ImageRow({
  items,
}: {
  items: {
    image: string;
    title: string;
    caption?: string;
    to?: string;
    search?: Record<string, unknown>;
  }[];
}) {
  return (
    <div className="no-scrollbar flex snap-x gap-3 overflow-x-auto px-5 pb-1">
      {items.map((it) => (
        <Link
          preload="intent"
          key={it.title}
          to={(it.to ?? "/pick") as never}
          search={it.search as never}
          className="relative block w-40 shrink-0 snap-start overflow-hidden rounded-2xl shadow-soft"
        >
          <Pic src={it.image} width={160} height={176} className="h-44 w-full object-cover" />
          <div className="absolute inset-0 scrim" />
          <div className="absolute inset-x-0 bottom-0 p-3">
            <p className="text-sm leading-tight font-semibold">{it.title}</p>
            {it.caption ? <p className="text-[11px] text-muted-foreground">{it.caption}</p> : null}
          </div>
        </Link>
      ))}
    </div>
  );
}

export function ActionButton({
  children,
  onClick,
  tone = "calm",
  icon: Icon,
}: {
  children: ReactNode;
  onClick?: () => void;
  tone?: "calm" | "warm" | "quiet";
  icon?: LucideIcon;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex min-h-12 w-full items-center justify-center gap-2 rounded-full px-5 py-3.5 text-base font-semibold transition-transform duration-200 active:scale-[0.99]",
        tone === "calm" && "grad-calm text-primary-foreground shadow-glow",
        tone === "warm" && "grad-warm text-accent-foreground",
        tone === "quiet" && "bg-surface-2 text-foreground",
      )}
    >
      {Icon ? <Icon className="size-5" /> : null}
      {children}
    </button>
  );
}

export function LinkButton({
  to,
  search,
  children,
  tone = "calm",
  icon: Icon,
  onClick,
}: {
  to: string;
  search?: Record<string, unknown>;
  children: ReactNode;
  tone?: "calm" | "warm" | "quiet";
  icon?: LucideIcon;
  onClick?: () => void;
}) {
  return (
    <Link
      preload="intent"
      to={to as never}
      search={search as never}
      onClick={onClick}
      className={cn(
        "flex min-h-12 w-full items-center justify-center gap-2 rounded-full px-5 py-3.5 text-base font-semibold transition-transform duration-200 active:scale-[0.99]",
        tone === "calm" && "grad-calm text-primary-foreground shadow-glow",
        tone === "warm" && "grad-warm text-accent-foreground",
        tone === "quiet" && "bg-surface-2 text-foreground",
      )}
    >
      {Icon ? <Icon className="size-5" /> : null}
      {children}
    </Link>
  );
}


export function MoreOptions({
  children,
  label = "More options",
}: {
  children: ReactNode;
  label?: string;
}) {
  return (
    <details className="group px-4 pt-4">
      <summary className="flex cursor-pointer list-none min-h-11 items-center justify-center gap-1.5 rounded-full bg-surface px-4 py-3 text-xs font-semibold tracking-wide uppercase">
        {label}
        <ChevronDown className="size-4 transition-transform group-open:rotate-180" />
      </summary>
      <div className="pt-3">{children}</div>
    </details>
  );
}

/** Tappable "why you'll like this" chip: shows one icon tag at a time, tap to cycle. */
export function WhyChip({ tags }: { tags: WhyTag[] }) {
  const [n, setN] = useState(0);
  if (!tags.length) return null;
  const tag = tags[n % tags.length]!;
  const Icon = whyIcons[tag.kind];
  return (
    <button
      type="button"
      aria-label="Why you'll like this"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        setN((v) => v + 1);
      }}
      className="mt-1.5 flex min-h-11 items-center gap-1.5 text-sm font-semibold text-primary"
    >
      <Icon className="size-4 shrink-0" />
      {tag.label}
      <span className="flex gap-1 pl-1">
        {tags.map((t, i) => (
          <span
            key={t.kind}
            className={cn(
              "size-1 rounded-full",
              i === n % tags.length ? "bg-primary" : "bg-primary/30",
            )}
          />
        ))}
      </span>
    </button>
  );
}


/** Small "listen" control that reads a block of text aloud in the chosen voice. */
const SpeakButtonImpl = lazy(() => import("./SpeakButton"));

/** Listen button. The voice engine loads only when this button is actually rendered. */
export function SpeakButton(props: { text: string; label?: string; className?: string }) {
  return (
    <Suspense fallback={null}>
      <SpeakButtonImpl {...props} />
    </Suspense>
  );
}

/** Round photo you can tap to take or choose a new picture. */
export function PhotoPicker({
  photo,
  fallback,
  alt,
  size = "size-16",
  onPick,
  onClear,
}: {
  photo?: string | undefined;
  fallback?: string;
  alt: string;
  size?: string;
  onPick: (dataUrl: string) => void;
  onClear?: (() => void) | undefined;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [busy, setBusy] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);

  return (
    <div className="flex flex-col items-center gap-1">
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        aria-label={`Change ${alt}`}
        className={cn("relative overflow-hidden rounded-full", size)}
      >
        {photo || fallback ? (
          <img
            src={photo || fallback}
            alt={alt}
            loading="lazy"
            decoding="async"
            className="size-full object-cover"
          />
        ) : (
          <span
            aria-hidden="true"
            data-testid="photo-picker-placeholder"
            className="flex size-full items-center justify-center bg-surface-2 text-muted-foreground"
          >
            <UserRound className="size-1/2" />
          </span>
        )}
        <span className="absolute inset-x-0 bottom-0 flex items-center justify-center bg-background/70 py-1">
          {busy ? (
            <Loader2 className="size-3 animate-spin text-primary" />
          ) : (
            <Camera className="size-3 text-primary" />
          )}
        </span>
      </button>
      {photo && onClear ? (
        <button
          type="button"
          onClick={onClear}
          className="text-[10px] font-semibold tracking-wide text-muted-foreground uppercase"
        >
          Remove photo
        </button>
      ) : null}
      {photoError ? (
        <p className="text-[10px] text-destructive">{photoError}</p>
      ) : null}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={async (e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          // Cancelling the camera / picker is normal — stay silent.
          if (!file) return;
          setBusy(true);
          setPhotoError(null);
          try {
            onPick(await fileToSmallDataUrl(file));
          } catch {
            setPhotoError("Couldn't use that photo.");
          } finally {
            setBusy(false);
          }
        }}
      />
    </div>
  );
}

export function MedicalDisclaimer({ className }: { className?: string }) {
  return (
    <div className={cn("px-4", className)}>
      <div className="rounded-2xl border-l-2 border-destructive/60 bg-surface p-4">
        <p className="text-[11px] font-semibold tracking-wide text-destructive uppercase">
          Medical disclaimer
        </p>
        <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
          Stopping suddenly can be dangerous for people with alcohol dependence. If you
          drink heavily every day, talk to a doctor first. For immediate danger or a
          medical emergency, call 911. For suicide, mental health, or emotional crisis
          support, call or text 988 (U.S.). Next Sober Hour is support, not medical
          advice, therapy, or a crisis
          service.
        </p>
      </div>
    </div>
  );
}

const DisclaimerSheet = lazy(() => import("@/components/DisclaimerSheet"));

export function DisclaimerButton({ className }: { className?: string }) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setMounted(true);
          setOpen(true);
        }}
        className={cn(
          "flex min-h-11 items-center gap-2 rounded-full bg-surface px-4 py-2.5 text-sm font-semibold text-muted-foreground",
          className,
        )}
      >
        <ShieldCheck className="size-4 text-destructive" />
        Read the disclaimer
      </button>

      {mounted && (
        <Suspense fallback={null}>
          <DisclaimerSheet open={open} onOpenChange={setOpen} />
        </Suspense>
      )}
    </>
  );
}

/** Two smaller "or try" cards so three real options are always on screen. */
export function AltPicks({
  items,
  onPick,
}: {
  items: { id: string; title: string; image: string }[];
  onPick: (id: string) => void;
}) {
  if (!items.length) return null;
  return (
    <div className="mt-3 px-5">
      <p className="mb-2 text-[11px] font-semibold tracking-[0.18em] text-muted-foreground uppercase">
        Or try
      </p>
      <div className="grid grid-cols-2 gap-3">
        {items.map((it) => (
          <button
            key={it.id}
            type="button"
            onClick={() => onPick(it.id)}
            className="relative h-24 overflow-hidden rounded-2xl text-left"
          >
            <Pic src={it.image} className={it.id === "m-walk-hour" || it.id === "o-jog-easy" ? "h-full w-full object-cover object-[50%_15%]" : "h-full w-full object-cover"} />
            <span className="absolute inset-0 scrim" />
            <span className="absolute inset-x-0 bottom-0 p-2.5 text-xs font-semibold leading-tight">
              {it.title}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
