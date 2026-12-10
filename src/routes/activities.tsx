import { PlusRoute } from "@/components/PlusRoute";
import { createFileRoute, useLocation } from "@tanstack/react-router";
import { freePassState, hasFreePass } from "@/lib/free-pass";
import { useEffect, useState } from "react";
import {
  Dumbbell,
  Film,
  Utensils,
  Music,
  Sparkles,
  PawPrint,
  Moon,
  Users,
  Trees,
} from "lucide-react";
import activities from "@/assets/activities.jpg";
import animalsImg from "@/assets/animals.jpg";
import sparklingCitrus from "@/assets/drinks/sparkling-citrus.jpg";
import stayInSeats from "@/assets/gameday/stay-in-the-seats.jpg";
import faith from "@/assets/faith.jpg";
import bowling from "@/assets/bowling.jpg";
import art from "@/assets/art.jpg";
import gymImg from "@/assets/gym.jpg";
import outsideImg from "@/assets/outside.jpg";
import {
  LinkButton,
  PhotoCard,
  Screen,
  SectionTitle,
  TopBar,
} from "@/components/visual";
import {
  defaultProfile,
  loadProfile,
  saveProfile,
  type Profile,
} from "@/lib/profile";

const times = [5, 15, 30, 60] as const;

export const Route = createFileRoute("/activities")({
  head: () => ({
    meta: [
      { title: "Do This Instead — What Sounds Good Right Now?" },
      {
        name: "description",
        content:
          "What sounds good right now? Pick your time, then pick a mini-adventure for the next hour.",
      },
      { property: "og:title", content: "Do This Instead" },
      { property: "og:description", content: "One hour. One choice. Something different." },
    ],
  }),
  component: ActivitiesRoute,
});

function ActivitiesRoute() {
  return (
    <PlusRoute feature="activities">
      <Activities />
    </PlusRoute>
  );
}

function Activities() {
  const location = useLocation();
  const pass = hasFreePass(location.pathname, location.state);
  const [profile, setProfile] = useState<Profile>(defaultProfile);

  useEffect(() => {
    setProfile(loadProfile());
  }, []);

  const pickTime = (t: number) => {
    const next = { ...profile, minutes: t };
    setProfile(next);
    saveProfile(next);
  };

  return (
    <Screen>
      <TopBar title="Do this instead" help />

      <section className="relative mx-5 overflow-hidden rounded-3xl">
        <img
          src={activities}
          alt="Adults hiking at sunset"
          loading="lazy"
          decoding="async"
          className="h-48 w-full object-cover"
        />
        <div className="absolute inset-0 scrim" />
        <p className="absolute inset-x-0 bottom-0 p-4 text-lg font-semibold">
          What sounds good right now?
        </p>
      </section>

      <SectionTitle>How long?</SectionTitle>
      <div className="no-scrollbar flex gap-2.5 overflow-x-auto px-5">
        {times.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => pickTime(t)}
            className={
              t === profile.minutes
                ? "min-h-11 shrink-0 rounded-full grad-calm px-6 text-sm font-semibold text-primary-foreground"
                : "min-h-11 shrink-0 rounded-full bg-surface-2 px-6 text-sm font-semibold text-foreground"
            }
          >
            {t} min
          </button>
        ))}
      </div>

      <SectionTitle>What sounds good?</SectionTitle>
      <div className="grid grid-cols-2 gap-3 px-5">
        <PhotoCard
          to="/pick"
          search={{ k: "move" }}
          image={gymImg}
          title="Move"
          icon={Dumbbell}
        />
        <PhotoCard
          to="/pick"
          search={{ k: "gameday" }}
          image={stayInSeats}
          title="Watch"
          icon={Film}
        />
        <PhotoCard
          to="/mocktails"
          {...(pass ? { state: freePassState("/mocktails") } : {})}
          image={sparklingCitrus}
          title="Eat or drink"
          icon={Utensils}
        />
        <PhotoCard
          to="/pick"
          search={{ k: "outside" }}
          image={outsideImg}
          title="Outside"
          icon={Trees}
        />
        <PhotoCard
          to="/pick"
          search={{ k: "creative" }}
          image={art}
          title="Create"
          icon={Music}
        />
        <PhotoCard
          to="/animals"
          {...(pass ? { state: freePassState("/animals") } : {})}
          image={animalsImg}
          title="Animals"
          icon={PawPrint}
        />
        <PhotoCard
          to="/pick"
          search={{ k: "quiet" }}
          image={faith}
          title="Quiet"
          icon={Moon}
        />
        <PhotoCard
          to="/pick"
          search={{ k: "social" }}
          image={bowling}
          title="SOCIAL"
          icon={Users}
        />
      </div>

      <div className="px-5 pt-6">
        <LinkButton to="/pick" icon={Sparkles}>
          Surprise me
        </LinkButton>
      </div>
    </Screen>
  );
}
