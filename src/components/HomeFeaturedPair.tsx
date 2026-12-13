import { useContext, useState } from "react";
import { Link } from "@tanstack/react-router";
import dating from "@/assets/dating.jpg";
import { CLUES_CHEMISTRY_INFO, cluesChemistryImg } from "@/lib/clues-chemistry";
import { PLUS_PREVIEWS } from "@/lib/plus-previews";
import { HomePlusContext } from "@/lib/home-plus";

type Key = "dating" | "clues";

/** Home pair: Dating & confidence (Plus) and Clues & Chemistry (coming soon).
 * The Clues card is informational only: no matching, location, server calls or saved data. */
export function HomeFeaturedPair() {
  const plus = useContext(HomePlusContext);
  const [open, setOpen] = useState<Key | null>(null);
  const toggle = (k: Key) => setOpen((v) => (v === k ? null : k));
  const tile = (k: Key, img: string, label: string, badge: string | null) => (
    <button
      type="button"
      aria-expanded={open === k}
      aria-controls={`featured-${k}`}
      onClick={() => toggle(k)}
      className={`relative flex flex-col overflow-hidden rounded-2xl bg-surface text-left transition-transform duration-200 active:scale-[0.99] motion-reduce:transition-none ${open === k ? "ring-2 ring-primary" : ""}`}
    >
      <img src={img} alt="" width={1024} height={768} loading="lazy" decoding="async" className="photo-lift aspect-[4/3] w-full object-cover" />
      {badge ? (
        <span className="absolute top-1.5 left-1.5 rounded-full bg-background/90 px-1.5 py-0.5 text-[0.65rem] font-bold tracking-wide text-primary">
          {badge}
        </span>
      ) : null}
      <span className="flex min-h-11 items-center justify-center px-1.5 py-1.5 text-center text-sm leading-tight font-semibold">
        {label}
      </span>
    </button>
  );
  return (
    <div className="px-4 pt-2.5" data-featured-pair="">
      <div className="grid grid-cols-2 gap-2.5">
        {tile("dating", dating, "Dating & confidence", plus === "free" ? "PLUS" : null)}
        {tile("clues", cluesChemistryImg, "Clues & Chemistry", "COMING SOON")}
      </div>
      <section
        id="featured-dating"
        hidden={open !== "dating"}
        className="animate-in fade-in slide-in-from-top-1 mt-2.5 overflow-hidden rounded-3xl bg-surface duration-200 motion-reduce:animate-none"
      >
        <img src={dating} alt="Two adults on a relaxed sober date" width={1024} height={768} loading="lazy" decoding="async" className="aspect-[4/3] w-full object-cover" />
        <div className="space-y-3 p-4">
          <h2 className="text-lg font-semibold">Dating & confidence</h2>
          <p className="text-sm leading-relaxed text-muted-foreground">{PLUS_PREVIEWS.dating.line}</p>
          <Link to="/confidence" className="grad-calm flex min-h-12 items-center justify-center rounded-2xl px-4 font-semibold text-primary-foreground">
            Open Dating & confidence
          </Link>
        </div>
      </section>
      <section
        id="featured-clues"
        hidden={open !== "clues"}
        className="animate-in fade-in slide-in-from-top-1 mt-2.5 overflow-hidden rounded-3xl bg-surface duration-200 motion-reduce:animate-none"
      >
        <div className="relative aspect-[4/3] w-full">
          <img
            src={cluesChemistryImg}
            alt="Two adults on a sunny waterfront plaza sharing a discovery on their phones"
            width={1024}
            height={768}
            loading="lazy"
            decoding="async"
            className="absolute inset-0 size-full object-cover"
          />
          <div className="grad-calm absolute inset-x-0 bottom-[10%] py-2 text-center text-sm font-extrabold tracking-[0.3em] text-primary-foreground shadow-soft">
            COMING SOON
          </div>
        </div>
        <div className="space-y-2 p-4">
          <p className="text-xs font-bold tracking-wide text-primary uppercase">Coming soon to Plus</p>
          <h2 className="text-lg font-semibold">Clues & Chemistry</h2>
          <p className="text-sm leading-relaxed text-muted-foreground">{CLUES_CHEMISTRY_INFO}</p>
        </div>
      </section>
    </div>
  );
}
