import { createFileRoute } from "@tanstack/react-router";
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
import mocktails from "@/assets/mocktails.jpg";
import gameday from "@/assets/gameday.jpg";
import faith from "@/assets/faith.jpg";
import bowling from "@/assets/bowling.jpg";
import art from "@/assets/art.jpg";
import gymImg from "@/assets/gym.jpg";
import outsideImg from "@/assets/outside.jpg";
import {
  ImageRow,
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
      { title: "Do This Instead — Sober Activity Ideas" },
      {
        name: "description",
        content:
          "Pick how long you have, then pick what sounds good. Picture-first sober activity ideas for the next hour.",
      },
      { property: "og:title", content: "Do This Instead" },
      { property: "og:description", content: "Pick a picture, fill the hour." },
    ],
  }),
  component: Activities,
});

function Activities() {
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
      <TopBar title="Do this instead" />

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
          Fill the hour.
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
          image={gameday}
          title="Watch"
          icon={Film}
        />
        <PhotoCard
          to="/mocktails"
          image={mocktails}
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
          title="People"
          icon={Users}
        />
      </div>

      <SectionTitle>Picked for you</SectionTitle>
      <ImageRow
        items={[
          {
            image: outsideImg,
            title: "Evening walk",
            caption: "Your usual 8pm dip",
            to: "/pick",
            search: { k: "outside" },
          },
          {
            image: bowling,
            title: "Bowling league",
            caption: "Friday nights",
            to: "/pick",
            search: { k: "social" },
          },
          {
            image: faith,
            title: "Quiet time",
            caption: "Sunday mornings",
            to: "/pick",
            search: { k: "faith" },
          },
        ]}
      />

      <div className="px-5 pt-6">
        <LinkButton to="/pick" icon={Sparkles}>
          Start the hour with one
        </LinkButton>
      </div>
    </Screen>
  );
}
