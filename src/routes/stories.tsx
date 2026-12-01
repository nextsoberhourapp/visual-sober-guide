import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Pencil, Plus, Quote, Trash2, UserRound, X } from "lucide-react";

import {
  LinkButton,
  PhotoPicker,
  Screen,
  SectionTitle,
  SpeakButton,
  TopBar,
} from "@/components/visual";
import { loadStories, newStoryId, saveStories, type Story } from "@/lib/stories";

export const Route = createFileRoute("/stories")({
  head: () => ({
    meta: [
      { title: "Sober Stories — Real People, Real Hours" },
      {
        name: "description",
        content:
          "Real people, one honest line each — from the hour you're in.",
      },
      { property: "og:title", content: "Sober Stories" },
      { property: "og:description", content: "Real people. One short line each." },
    ],
  }),
  component: Stories,
});

type Draft = { id: string; name: string; line: string; photo?: string };

function Stories() {
  const [stories, setStories] = useState<Story[]>([]);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);

  useEffect(() => setStories(loadStories()), []);

  const commit = (list: Story[]) => {
    setStories(list);
    saveStories(list);
  };

  const save = () => {
    if (!draft) return;
    const clean: Story = {
      id: draft.id,
      name: draft.name.trim() || "Anonymous",
      line: draft.line.trim(),
      ...(draft.photo ? { photo: draft.photo } : {}),
    };
    if (!clean.line) return;
    commit(
      stories.some((s) => s.id === clean.id)
        ? stories.map((s) => (s.id === clean.id ? clean : s))
        : [...stories, clean],
    );
    setDraft(null);
  };

  return (
    <Screen>
      <TopBar title="Sober stories" />

      {draft ? (
        <section className="mx-5 rounded-3xl bg-surface p-4">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold">Add a story</p>
            <button
              type="button"
              aria-label="Close"
              onClick={() => setDraft(null)}
              className="flex size-11 items-center justify-center rounded-full bg-surface-2"
            >
              <X className="size-5" />
            </button>

          </div>

          <div className="mt-4 flex items-center gap-4">
            <PhotoPicker
              photo={draft.photo}
              alt="story photo"
              onPick={(photo) => setDraft({ ...draft, photo })}
              onClear={() => setDraft({ ...draft, photo: "" })}
            />
            <input
              type="text"
              value={draft.name}
              placeholder="Name, age"
              aria-label="Name"
              onChange={(e) => setDraft({ ...draft, name: e.target.value })}
              className="min-w-0 flex-1 rounded-xl bg-surface-2 px-3 py-2 text-sm outline-none placeholder:text-muted-foreground"
            />
          </div>

          <textarea
            value={draft.line}
            placeholder="One short line about the hour they got through"
            aria-label="Their line"
            rows={3}
            maxLength={200}
            onChange={(e) => setDraft({ ...draft, line: e.target.value })}
            className="mt-3 w-full rounded-xl bg-surface-2 px-3 py-2 text-sm outline-none placeholder:text-muted-foreground"
          />

          <button
            type="button"
            onClick={save}
            disabled={!draft.line.trim()}
            className="mt-3 min-h-12 w-full rounded-2xl grad-calm text-sm font-semibold text-primary-foreground disabled:opacity-50"
          >
            Save story
          </button>
        </section>
      ) : null}

      {stories.length === 0 ? (
        <>
          <section className="relative mx-5 mt-2 overflow-hidden rounded-3xl">
            <div
              aria-hidden="true"
              className="grad-calm flex h-52 w-full items-center justify-center"
            >
              <Quote className="size-12 text-muted-foreground" />
            </div>
            <div className="absolute inset-0 scrim" />
            <p className="absolute inset-x-0 bottom-0 p-4 text-lg font-semibold">
              No stories yet. Add the first one.
            </p>
          </section>
          <p className="px-5 pt-3 text-sm text-muted-foreground">
            Real people only — a photo, a name and one honest line.
          </p>
        </>
      ) : (
        <>
          <SectionTitle>Real people</SectionTitle>
          <div className="grid gap-3 px-5">
            {stories.map((s) => (
              <div
                key={s.id}
                className="relative overflow-hidden rounded-2xl shadow-soft"
              >
                {s.photo ? (
                  <img
                    src={s.photo}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="no-photo-lift h-44 w-full object-cover"
                  />
                ) : (
                  <div
                    aria-hidden="true"
                    className="grad-calm flex h-44 w-full items-center justify-center"
                  >
                    <UserRound className="size-12 text-muted-foreground" />
                  </div>
                )}
                <div className="absolute inset-0 scrim" />

                <div className="absolute top-3 right-3 flex items-center gap-2">
                  <button
                    type="button"
                    aria-label={`Edit ${s.name}`}
                    onClick={() => setDraft({ ...s })}
                    className="flex size-11 items-center justify-center rounded-full bg-background/60 backdrop-blur-sm"
                  >
                    <Pencil className="size-5 text-primary" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete ${s.name}`}
                    onClick={() => {
                      if (confirmId === s.id) {
                        setConfirmId(null);
                        commit(stories.filter((x) => x.id !== s.id));
                      } else setConfirmId(s.id);
                    }}
                    className={
                      confirmId === s.id
                        ? "min-h-11 rounded-full bg-background/70 px-3 py-2 text-xs font-semibold text-destructive uppercase backdrop-blur-sm"
                        : "flex size-11 items-center justify-center rounded-full bg-background/60 backdrop-blur-sm"
                    }
                  >
                    {confirmId === s.id ? "Sure?" : <Trash2 className="size-5" />}
                  </button>
                </div>


                <div className="absolute inset-x-0 bottom-0 p-4">
                  <p className="text-base font-semibold">"{s.line}"</p>
                  <div className="mt-1 flex items-center gap-2">
                    <p className="flex-1 text-xs text-muted-foreground">{s.name}</p>
                    <SpeakButton text={`${s.line} — ${s.name}`} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      <div className="grid gap-2.5 px-5 pt-6">
        {!draft ? (
          <button
            type="button"
            onClick={() =>
              setDraft({ id: newStoryId(), name: "", line: "" })
            }
            className="flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-surface-2 text-sm font-semibold"
          >
            <Plus className="size-4 text-primary" />
            Add a story
          </button>
        ) : null}
        <LinkButton to="/hour" search={{ m: 60, a: "My own hour" }}>
          Start my own hour
        </LinkButton>
      </div>
    </Screen>
  );
}
