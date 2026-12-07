import seatedStretchesImg from "@/assets/activities/seated-stretch-desk.jpg.asset.json";
import collageSunflowerImg from "@/assets/activities/collage-sunflower.jpg.asset.json";
import beginnerClassImg from "@/assets/activities/beginner-class-spanish.jpg.asset.json";
import coupleGardenImg from "@/assets/activities/couple-garden.jpg.asset.json";
import frisbeeDogImg from "@/assets/activities/frisbee-dog.jpg.asset.json";
import oldPhotosImg from "@/assets/activities/old-photos.jpg.asset.json";
import videoCallImg from "@/assets/activities/video-call.jpg.asset.json";
import audiobookImg from "@/assets/activities/audiobook.jpg.asset.json";
import textGoodThingImg from "@/assets/activities/text-good-thing-okay.jpg.asset.json";
import skateLoopImg from "@/assets/activities/skate-scooter-loop.jpg.asset.json";
import coffeeMeetImg from "@/assets/activities/coffee-meet.jpg.asset.json";
import photoWalkImg from "@/assets/activities/photo-walk.jpg.asset.json";
import gameHighlightsImg from "@/assets/activities/game-highlights.jpg.asset.json";
import easyJogImg from "@/assets/activities/easy-jog.jpg.asset.json";
import privateLetterImg from "@/assets/activities/private-letter.jpg.asset.json";
import longWalkMusicImg from "@/assets/activities/long-walk-music.jpg.asset.json";
import walkTheStairsImg from "@/assets/activities/walk-the-stairs.jpg.asset.json";
import walkAndTalkImg from "@/assets/activities/walk-and-talk.jpg.asset.json";
import halftimeLapImg from "@/assets/activities/halftime-lap.jpg.asset.json";
import gingerLimeFizzImg from "@/assets/activities/ginger-lime-fizz.jpg.asset.json";
import coldWaterImg from "@/assets/activities/cold-water.jpg.asset.json";
import thriftRunImg from "@/assets/activities/thrift-run.jpg.asset.json";
import skatingSessionImg from "@/assets/activities/skating-session.jpg.asset.json";
import arcadeRunImg from "@/assets/activities/arcade-run.jpg.asset.json";
import bowlingNightImg from "@/assets/activities/bowling-night.jpg.asset.json";
import sportsBarImg from "@/assets/gameday/sports-bar.jpg.asset.json";
import karaokeHomeImg from "@/assets/activities/karaoke-home.jpg.asset.json";
import cakeNightImg from "@/assets/activities/cake-night.jpg.asset.json";
import bikeRideImg from "@/assets/activities/bike-ride.jpg.asset.json";
import sayGoodThingImg from "@/assets/activities/say-one-good-thing.jpg.asset.json";
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { photoFor } from "@/lib/activity-photo";
import cookingImg from "@/assets/activities/cooking.jpg.asset.json";
import gameNightImg from "@/assets/activities/game-night.jpg.asset.json";
import puzzleImg from "@/assets/activities/puzzle.jpg.asset.json";
import meAtTheGameImg from "@/assets/gameday/me-at-the-game.jpg.asset.json";
import smoothieImg from "@/assets/activities/smoothie.jpg.asset.json";
import tidySurfaceImg from "@/assets/activities/tidy-surface.jpg.asset.json";
import liveMusicImg from "@/assets/activities/live-music.jpg.asset.json";
import warmShowerImg from "@/assets/activities/warm-shower.jpg.asset.json";
import windowSkyImg from "@/assets/activities/window-sky.jpg.asset.json";
import miniGolfImg from "@/assets/activities/mini-golf.jpg.asset.json";
import { suggestions } from "@/lib/activity-images";
import { libraryIdeas } from "@/lib/library/shared";
import { GP_LIBRARY_PLAYS } from "@/lib/library/game-plan";
import { dedupePhotos } from "@/lib/dedupe-photos";
import { CALM_CARD } from "@/lib/calm-card";
import berry from "@/assets/drinks/berry-basil-fizz.jpg";
import citrus from "@/assets/drinks/sparkling-citrus.jpg";
import icedTea from "@/assets/drinks/iced-tea.jpg";
import lemonade from "@/assets/drinks/lemonade.jpg";
import golf from "@/assets/golf.jpg";
import cookingTogetherImg from "@/assets/activities/cooking-together.jpg.asset.json";
import volunteerSignUpImg from "@/assets/activities/volunteer-sign-up.jpg.asset.json";
import escapeRoomPuzzleImg from "@/assets/activities/escape-room-puzzle-box.jpg.asset.json";
import shadowboxImg from "@/assets/activities/shadowbox.jpg.asset.json";
import movieNightImg from "@/assets/activities/movie-night.jpg.asset.json";
import jazzRecordImg from "@/assets/activities/jazz-record.jpg.asset.json";
import comedySpecialImg from "@/assets/activities/comedy-special.jpg.asset.json";
import feetUpImg from "@/assets/activities/feet-up.jpg.asset.json";
import threeStarsImg from "@/assets/activities/three-stars.jpg.asset.json";
import playlistImg from "@/assets/activities/playlist.jpg.asset.json";
import makeABeatImg from "@/assets/activities/make-a-beat.jpg.asset.json";
import learnASongImg from "@/assets/activities/learn-a-song.jpg.asset.json";
import halftimeCoffeeImg from "@/assets/activities/halftime-coffee.jpg.asset.json";
import sparklingFruitImg from "@/assets/activities/sparkling-fruit.jpg.asset.json";
import moviesAloneImg from "@/assets/activities/movies-alone.jpg.asset.json";
import fixOneThingImg from "@/assets/activities/grill-repair.jpg.asset.json";
import bakeCookiesImg from "@/assets/activities/bake-cookies.jpg.asset.json";
import rearrangeShelfImg from "@/assets/activities/rearrange-shelf.jpg.asset.json";
import pickupGameImg from "@/assets/activities/pickup-game.jpg.asset.json";
import staffedPoolImg from "@/assets/activities/staffed-pool.jpg.asset.json";
import danceThreeSongsImg from "@/assets/activities/dance-three-songs.jpg.asset.json";
import hitTheBagImg from "@/assets/activities/hit-the-bag.jpg.asset.json";
import swimLapsImg from "@/assets/activities/swim-laps.jpg.asset.json";
import triviaNightImg from "@/assets/activities/trivia-night-red-planet.jpg.asset.json";
import hostMocktailsImg from "@/assets/activities/host-mocktails.jpg.asset.json";
import spanishLanguageStudyImg from "@/assets/activities/spanish-language-study.jpg.asset.json";
import boardGameImg from "@/assets/activities/board-game-together.jpg.asset.json";
import mocktails from "@/assets/mocktails.jpg";
import gameday from "@/assets/gameday.jpg";

const bad = /(mocktails|gameday|wedding)\.jpg|mocktails-home|gameday-home/;
// Founder-approved Game Plan photo. The prohibited-image check looks past this one
// exact import string only — never a regex on the word "mocktails".
const APPROVED_MOCKTAILS_IMPORT = 'from "@/assets/activities/host-mocktails.jpg.asset.json"';
const withoutApprovedImport = (text: string) => text.split(APPROVED_MOCKTAILS_IMPORT).join("");
const all = [...suggestions, ...libraryIdeas];
const img = (id: string) => all.find((s) => s.id === id)?.image ?? "missing";

describe("Batch E pictures", () => {
  it("no built-in idea uses the cocktail, red-cup or wedding photo", () => {
    for (const s of all) expect([mocktails, gameday]).not.toContain(s.image);
  });
  it("swapped drinks get the matching drink photo", () => {
    expect(img("berry-spritz")).toBe(berry);
    expect(img("citrus-fizz")).toBe(citrus);
    expect(img("d-iced-tea")).toBe(icedTea);
  });
  it("ginger lime fizz photo is used by exactly ginger-mule", () => {
    expect(suggestions.filter((x) => x.image === gingerLimeFizzImg.url).map((x) => x.id)).toEqual(["ginger-mule"]);
    expect(libraryIdeas.filter((x) => x.image === gingerLimeFizzImg.url).map((x) => x.id)).toEqual([]);
    expect(gingerLimeFizzImg.url).toMatch(/^\/__l5e\/assets-v1\/[0-9a-f-]+\/ginger-lime-fizz\.jpg$/);
  });
  it("range goes to golf, mini golf gets its own photo", () => {
    expect(img("driving-range")).toBe(golf);
    expect(photoFor("Hit a bucket at the range", undefined, "move")).toBe(golf);
    expect(photoFor("Mini golf", undefined, "social")).toBe(miniGolfImg.url);
  });
  it("cooking photo is used by exactly cook-something and kitchen-new-dish; no cooking keyword", () => {
    const ids = suggestions.filter((x) => x.image === cookingImg.url).map((x) => x.id).sort();
    expect(ids).toEqual(["cook-something", "kitchen-new-dish"]);
    expect(cookingImg.url).toMatch(/^\/__l5e\/assets-v1\/[0-9a-f-]+\/cooking\.jpg$/);
    expect(photoFor("Cooking something new", undefined, undefined)).toBe(CALM_CARD);
  });
  it("game night photo is used by exactly game-night", () => {
    expect(all.filter((x) => x.image === gameNightImg.url).map((x) => x.id)).toEqual(["game-night"]);
    expect(gameNightImg.url).toMatch(/^\/__l5e\/assets-v1\/[0-9a-f-]+\/game-night\.jpg$/);
  });
  it("board game photo is used exactly once, only by s-board-game", () => {
    expect([...new Set(all.filter((x) => x.image === boardGameImg.url).map((x) => x.id))]).toEqual(["s-board-game"]);
    expect(boardGameImg.url).toMatch(/^\/__l5e\/assets-v1\/[0-9a-f-]+\/board-game-together\.jpg$/);
  });
  it("spanish classroom photo is used by exactly c-learn-words", () => {
    expect(suggestions.filter((x) => x.image === spanishLanguageStudyImg.url).map((x) => x.id)).toEqual(["c-learn-words"]);
    expect(libraryIdeas.filter((x) => x.image === spanishLanguageStudyImg.url).map((x) => x.id)).toEqual(["c-learn-words"]);
    expect(spanishLanguageStudyImg.url).toMatch(/^\/__l5e\/assets-v1\/[0-9a-f-]+\/spanish-language-study\.jpg$/);
  });
  it("host mocktails photo is used only by d-host-drinks", () => {
    expect([...new Set(all.filter((x) => x.image === hostMocktailsImg.url).map((x) => x.id))]).toEqual(["d-host-drinks"]);
    expect(hostMocktailsImg.url).toMatch(/^\/__l5e\/assets-v1\/[0-9a-f-]+\/host-mocktails\.jpg$/);
  });
  it("staffed pool photo is used by exactly m-swim-out", () => {
    expect(suggestions.filter((x) => x.image === staffedPoolImg.url).map((x) => x.id)).toEqual(["m-swim-out"]);
    expect(libraryIdeas.filter((x) => x.image === staffedPoolImg.url).map((x) => x.id)).toEqual(["m-swim-out"]);
    expect(staffedPoolImg.url).toMatch(/^\/__l5e\/assets-v1\/[0-9a-f-]+\/staffed-pool\.jpg$/);
  });
  it("pickup game photo is used by exactly m-pickup-game", () => {
    expect(suggestions.filter((x) => x.image === pickupGameImg.url).map((x) => x.id)).toEqual(["m-pickup-game"]);
    expect(libraryIdeas.filter((x) => x.image === pickupGameImg.url).map((x) => x.id)).toEqual(["m-pickup-game"]);
    expect(pickupGameImg.url).toMatch(/^\/__l5e\/assets-v1\/[0-9a-f-]+\/pickup-game\.jpg$/);
  });
  it("learn a song photo is used by exactly c-learn-song", () => {
    expect(suggestions.filter((x) => x.image === learnASongImg.url).map((x) => x.id)).toEqual(["c-learn-song"]);
    expect(libraryIdeas.filter((x) => x.image === learnASongImg.url).map((x) => x.id)).toEqual(["c-learn-song"]);
    expect(learnASongImg.url).toMatch(/^\/__l5e\/assets-v1\/[0-9a-f-]+\/learn-a-song\.jpg$/);
  });
  it("rearrange shelf photo is used by exactly c-rearrange", () => {
    expect(suggestions.filter((x) => x.image === rearrangeShelfImg.url).map((x) => x.id)).toEqual(["c-rearrange"]);
    expect(libraryIdeas.filter((x) => x.image === rearrangeShelfImg.url).map((x) => x.id)).toEqual(["c-rearrange"]);
    expect(rearrangeShelfImg.url).toMatch(/^\/__l5e\/assets-v1\/[0-9a-f-]+\/rearrange-shelf\.jpg$/);
  });
  it("bake cookies photo is used by exactly c-bake", () => {
    expect(suggestions.filter((x) => x.image === bakeCookiesImg.url).map((x) => x.id)).toEqual(["c-bake"]);
    expect(libraryIdeas.filter((x) => x.image === bakeCookiesImg.url).map((x) => x.id)).toEqual(["c-bake"]);
    expect(bakeCookiesImg.url).toMatch(/^\/__l5e\/assets-v1\/[0-9a-f-]+\/bake-cookies\.jpg$/);
  });
  it("sparkling fruit photo is used by exactly d-sparkling-mix", () => {
    expect(suggestions.filter((x) => x.image === sparklingFruitImg.url).map((x) => x.id)).toEqual(["d-sparkling-mix"]);
    expect(libraryIdeas.filter((x) => x.image === sparklingFruitImg.url).map((x) => x.id)).toEqual(["d-sparkling-mix"]);
    expect(sparklingFruitImg.url).toMatch(/^\/__l5e\/assets-v1\/[0-9a-f-]+\/sparkling-fruit\.jpg$/);
  });
  it("movies alone photo is used by exactly q-movies-alone", () => {
    expect(suggestions.filter((x) => x.image === moviesAloneImg.url).map((x) => x.id)).toEqual(["q-movies-alone"]);
    expect(libraryIdeas.filter((x) => x.image === moviesAloneImg.url).map((x) => x.id)).toEqual(["q-movies-alone"]);
    expect(moviesAloneImg.url).toMatch(/^\/__l5e\/assets-v1\/[0-9a-f-]+\/movies-alone\.jpg$/);
  });
  it("grill repair photo is used by exactly c-fix-thing", () => {
    expect(suggestions.filter((x) => x.image === fixOneThingImg.url).map((x) => x.id)).toEqual(["c-fix-thing"]);
    expect(libraryIdeas.filter((x) => x.image === fixOneThingImg.url).map((x) => x.id)).toEqual(["c-fix-thing"]);
    expect(fixOneThingImg.url).toMatch(/^\/__l5e\/assets-v1\/[0-9a-f-]+\/grill-repair\.jpg$/);
  });
  it("halftime coffee photo is used by exactly halftime-coffee", () => {
    expect(suggestions.filter((x) => x.image === halftimeCoffeeImg.url).map((x) => x.id)).toEqual(["halftime-coffee"]);
    expect(libraryIdeas.filter((x) => x.image === halftimeCoffeeImg.url).map((x) => x.id)).toEqual([]);
    expect(halftimeCoffeeImg.url).toMatch(/^\/__l5e\/assets-v1\/[0-9a-f-]+\/halftime-coffee\.jpg$/);
  });

  it("make a beat photo is used by exactly make-a-beat", () => {
    expect(suggestions.filter((x) => x.image === makeABeatImg.url).map((x) => x.id)).toEqual(["make-a-beat"]);
    expect(libraryIdeas.filter((x) => x.image === makeABeatImg.url).map((x) => x.id)).toEqual([]);
    expect(makeABeatImg.url).toMatch(/^\/__l5e\/assets-v1\/[0-9a-f-]+\/make-a-beat\.jpg$/);
  });

  it("playlist photo is used by exactly play-music", () => {
    expect(suggestions.filter((x) => x.image === playlistImg.url).map((x) => x.id)).toEqual(["play-music"]);
    expect(libraryIdeas.filter((x) => x.image === playlistImg.url).map((x) => x.id)).toEqual([]);
    expect(playlistImg.url).toMatch(/^\/__l5e\/assets-v1\/[0-9a-f-]+\/playlist\.jpg$/);
  });

  it("three stars photo is used by exactly o-stargaze", () => {
    expect(suggestions.filter((x) => x.image === threeStarsImg.url).map((x) => x.id)).toEqual(["o-stargaze"]);
    expect(libraryIdeas.filter((x) => x.image === threeStarsImg.url).map((x) => x.id)).toEqual(["o-stargaze"]);
    expect(threeStarsImg.url).toMatch(/^\/__l5e\/assets-v1\/[0-9a-f-]+\/three-stars\.jpg$/);
  });

  it("feet up photo is used by exactly q-floor-stretch", () => {
    expect(suggestions.filter((x) => x.image === feetUpImg.url).map((x) => x.id)).toEqual(["q-floor-stretch"]);
    expect(libraryIdeas.filter((x) => x.image === feetUpImg.url).map((x) => x.id)).toEqual(["q-floor-stretch"]);
    expect(feetUpImg.url).toMatch(/^\/__l5e\/assets-v1\/[0-9a-f-]+\/feet-up\.jpg$/);
  });

  it("comedy special photo is used by exactly comedy-special", () => {
    expect(suggestions.filter((x) => x.image === comedySpecialImg.url).map((x) => x.id)).toEqual(["comedy-special"]);
    expect(libraryIdeas.filter((x) => x.image === comedySpecialImg.url).map((x) => x.id)).toEqual([]);
    expect(comedySpecialImg.url).toMatch(/^\/__l5e\/assets-v1\/[0-9a-f-]+\/comedy-special\.jpg$/);
  });

  it("jazz record photo is used by exactly jazz-record", () => {
    expect(suggestions.filter((x) => x.image === jazzRecordImg.url).map((x) => x.id)).toEqual(["jazz-record"]);
    expect(libraryIdeas.filter((x) => x.image === jazzRecordImg.url).map((x) => x.id)).toEqual([]);
    expect(jazzRecordImg.url).toMatch(/^\/__l5e\/assets-v1\/[0-9a-f-]+\/jazz-record\.jpg$/);
  });

  it("movie night photo is used by exactly movie-night", () => {
    expect(suggestions.filter((x) => x.image === movieNightImg.url).map((x) => x.id)).toEqual(["movie-night"]);
    expect(libraryIdeas.filter((x) => x.image === movieNightImg.url).map((x) => x.id)).toEqual([]);
    expect(movieNightImg.url).toMatch(/^\/__l5e\/assets-v1\/[0-9a-f-]+\/movie-night\.jpg$/);
  });
  it("shadowbox photo is used by exactly m-shadowbox", () => {
    expect(suggestions.filter((x) => x.image === shadowboxImg.url).map((x) => x.id)).toEqual(["m-shadowbox"]);
    expect(libraryIdeas.filter((x) => x.image === shadowboxImg.url).map((x) => x.id)).toEqual(["m-shadowbox"]);
    expect(shadowboxImg.url).toMatch(/^\/__l5e\/assets-v1\/[0-9a-f-]+\/shadowbox\.jpg$/);
  });
  it("dance photo is used by exactly m-dance", () => {
    expect(suggestions.filter((x) => x.image === danceThreeSongsImg.url).map((x) => x.id)).toEqual(["m-dance"]);
    expect(libraryIdeas.filter((x) => x.image === danceThreeSongsImg.url).map((x) => x.id)).toEqual(["m-dance"]);
    expect(danceThreeSongsImg.url).toMatch(/^\/__l5e\/assets-v1\/[0-9a-f-]+\/dance-three-songs\.jpg$/);
  });
  it("bag photo is used by exactly boxing-bag", () => {
    expect(suggestions.filter((x) => x.image === hitTheBagImg.url).map((x) => x.id)).toEqual(["boxing-bag"]);
    expect(libraryIdeas.filter((x) => x.image === hitTheBagImg.url)).toEqual([]);
    expect(hitTheBagImg.url).toMatch(/^\/__l5e\/assets-v1\/[0-9a-f-]+\/hit-the-bag\.jpg$/);
  });
  it("swim photo is used by exactly swim-laps", () => {
    expect(suggestions.filter((x) => x.image === swimLapsImg.url).map((x) => x.id)).toEqual(["swim-laps"]);
    expect(libraryIdeas.filter((x) => x.image === swimLapsImg.url)).toEqual([]);
    expect(swimLapsImg.url).toMatch(/^\/__l5e\/assets-v1\/[0-9a-f-]+\/swim-laps\.jpg$/);
  });
  it("trivia photo is used by exactly trivia-night", () => {
    expect(suggestions.filter((x) => x.image === triviaNightImg.url).map((x) => x.id)).toEqual(["trivia-night"]);
    expect(libraryIdeas.filter((x) => x.image === triviaNightImg.url)).toEqual([]);
    expect(triviaNightImg.url).toMatch(/^\/__l5e\/assets-v1\/[0-9a-f-]+\/trivia-night-red-planet\.jpg$/);
  });
  it("puzzle-box photo is used by exactly escape-room", () => {
    expect(suggestions.filter((x) => x.image === escapeRoomPuzzleImg.url).map((x) => x.id)).toEqual(["escape-room"]);
    expect(libraryIdeas.filter((x) => x.image === escapeRoomPuzzleImg.url)).toEqual([]);
    expect(escapeRoomPuzzleImg.url).toMatch(/^\/__l5e\/assets-v1\/[0-9a-f-]+\/escape-room-puzzle-box\.jpg$/);
  });
  it("volunteer photo is used by exactly volunteer-shift", () => {
    expect(suggestions.filter((x) => x.image === volunteerSignUpImg.url).map((x) => x.id)).toEqual(["volunteer-shift"]);
    expect(libraryIdeas.filter((x) => x.image === volunteerSignUpImg.url)).toEqual([]);
    expect(volunteerSignUpImg.url).toMatch(/^\/__l5e\/assets-v1\/[0-9a-f-]+\/volunteer-sign-up\.jpg$/);
  });
  it("cooking together photo is used by exactly s-cook-together", () => {
    expect(suggestions.filter((x) => x.image === cookingTogetherImg.url).map((x) => x.id)).toEqual(["s-cook-together"]);
    expect(libraryIdeas.filter((x) => x.image === cookingTogetherImg.url).map((x) => x.id)).toEqual(["s-cook-together"]);
    expect(cookingTogetherImg.url).toMatch(/^\/__l5e\/assets-v1\/[0-9a-f-]+\/cooking-together\.jpg$/);
  });
  it("puzzle photo is used only by q-puzzle, with the solitaire line", () => {
    expect([...new Set(all.filter((x) => x.image === puzzleImg.url).map((x) => x.id))]).toEqual(["q-puzzle"]);
    expect(all.find((x) => x.id === "q-puzzle")?.caption).toBe("30 min · crossword, sudoku or solitaire");
    expect(readFileSync(join(process.cwd(), "src/lib/library/shared.ts"), "utf8")).toContain('"Crossword, sudoku or solitaire"');
    expect(puzzleImg.url).toMatch(/^\/__l5e\/assets-v1\/[0-9a-f-]+\/puzzle\.jpg$/);
  });
  it("Game Day header uses the me-at-the-game photo and nothing else does", () => {
    const src = readFileSync(join(process.cwd(), "src/routes/gameday.tsx"), "utf8");
    expect(src).toContain("<Pic src={meAtTheGameImg.url} icon={Trophy}");
    expect(all.some((x) => x.image === meAtTheGameImg.url)).toBe(false);
    for (const dir of ["src/routes", "src/lib", "src/components"]) {
      const walk = (d: string): string[] => readdirSync(join(process.cwd(), d), { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]);
      for (const f of walk(dir)) if (!f.endsWith("gameday.tsx")) expect(readFileSync(join(process.cwd(), f), "utf8")).not.toContain("me-at-the-game");
    }
  });
  it("smoothie photo is used only by d-smoothie", () => {
    expect([...new Set(all.filter((x) => x.image === smoothieImg.url).map((x) => x.id))]).toEqual(["d-smoothie"]);
  });
  it("tidy photo is used only by q-tidy-one", () => {
    expect([...new Set(all.filter((x) => x.image === tidySurfaceImg.url).map((x) => x.id))]).toEqual(["q-tidy-one"]);
  });
  it("cool water photo is used only by q-cold-water", () => {
    expect([...new Set(all.filter((x) => x.image === coldWaterImg.url).map((x) => x.id))]).toEqual(["q-cold-water"]);
  });
  it("warm shower photo is used only by q-shower-reset", () => {
    expect([...new Set(all.filter((x) => x.image === warmShowerImg.url).map((x) => x.id))]).toEqual(["q-shower-reset"]);
  });
  it("sky photo is used only by q-window-sky", () => {
    expect([...new Set(all.filter((x) => x.image === windowSkyImg.url).map((x) => x.id))]).toEqual(["q-window-sky"]);
  });

  it("thrift photo is used only by thrift-run", () => {
    expect([...new Set(all.filter((x) => x.image === thriftRunImg.url).map((x) => x.id))]).toEqual(["thrift-run"]);
  });

  it("skating photo is used only by skating-session", () => {
    expect([...new Set(all.filter((x) => x.image === skatingSessionImg.url).map((x) => x.id))]).toEqual(["skating-session"]);
  });

  it("arcade photo is used only by arcade-run", () => {
    expect([...new Set(all.filter((x) => x.image === arcadeRunImg.url).map((x) => x.id))]).toEqual(["arcade-run"]);
  });

  it("bowling photo is used only by bowling", () => {
    expect([...new Set(all.filter((x) => x.image === bowlingNightImg.url).map((x) => x.id))]).toEqual(["bowling"]);
  });

  it("karaoke photo is used only by s-karaoke-home", () => {
    expect([...new Set(all.filter((x) => x.image === karaokeHomeImg.url).map((x) => x.id))]).toEqual(["s-karaoke-home"]);
  });

  it("dessert photo is used only by s-cake-night", () => {
    expect([...new Set(all.filter((x) => x.image === cakeNightImg.url).map((x) => x.id))]).toEqual(["s-cake-night"]);
  });
  it("bike photo is used only by bike-ride", () => {
    expect([...new Set(all.filter((x) => x.image === bikeRideImg.url).map((x) => x.id))]).toEqual(["bike-ride"]);
  });
  it("affirmation photo is used only by s-toast-alt", () => {
    expect([...new Set(all.filter((x) => x.image === sayGoodThingImg.url).map((x) => x.id))]).toEqual(["s-toast-alt"]);
  });
  it("live music photo is used only by live-music", () => {
    expect([...new Set(all.filter((x) => x.image === liveMusicImg.url).map((x) => x.id))]).toEqual(["live-music"]);
    expect(liveMusicImg.url).toMatch(/^\/__l5e\/assets-v1\/[0-9a-f-]+\/live-music\.jpg$/);
  });
  it("Mini golf built-in and AI match use the approved photo; tee time stays golf", () => {
    expect(img("s-mini-golf")).toBe(miniGolfImg.url);
    expect(miniGolfImg.url).toMatch(/^\/__l5e\/assets-v1\/[0-9a-f-]+\/mini-golf\.jpg$/);
    expect(photoFor("Mini golf", undefined, undefined)).toBe(miniGolfImg.url);
    expect(photoFor("Book a tee time", undefined, undefined)).toBe(golf);
  });
  it("AI idea with no real keyword match gets the calm card, never a category photo", () => {
    expect(photoFor("Try a new hobby", undefined, "move")).toBe(CALM_CARD);
    expect(photoFor("Root for your team", undefined, "gameday")).toBe(CALM_CARD);
  });
  it('"Splash cold water on your face" gets the calm card, not a drink photo', () => {
    expect(photoFor("Splash cold water on your face", undefined, "quiet")).toBe(CALM_CARD);
  });
  it("only clear drink words match a drink photo", () => {
    expect(photoFor("Pour a sparkling soda", undefined, "drink")).toBe(citrus);
    expect(photoFor("Make fresh lemonade", undefined, "drink")).toBe(lemonade);
    expect(photoFor("Have a drink of juice", undefined, "drink")).toBe(CALM_CARD);
  });
  it("Game Plan never picks pictures by title length", () => {
    const src = readFileSync(join(process.cwd(), "src/routes/game-plan.tsx"), "utf8");
    expect(src).not.toMatch(/title\.length\)?\s*%/);
    expect(withoutApprovedImport(src)).not.toMatch(bad);
    expect(GP_LIBRARY_PLAYS.find((p) => p.id === "gp-water-hand")?.image).toBe("mintLime");
  });
  it("repeated photos on one screen become the calm card", () => {
    const out = dedupePhotos([{ image: "a.jpg" }, { image: "b.jpg" }, { image: "a.jpg" }]);
    expect(out.map((o) => o.image)).toEqual(["a.jpg", "b.jpg", CALM_CARD]);
  });
  it('"watching at home" on Game Plan shows the approved home-watching photo', () => {
    const src = readFileSync(join(process.cwd(), "src/routes/game-plan.tsx"), "utf8");
    const line = src.split("\n").find((l) => l.includes('value: "watching at home"'));
    expect(line, "watching at home option exists").toBeTruthy();
    expect(line).toContain("watchingAtHomeImg.url");
    expect(line).not.toContain("CALM_CARD");
    const pointer = JSON.parse(
      readFileSync(join(process.cwd(), "src/assets/gameday/watching-at-home.jpg.asset.json"), "utf8"),
    ) as { url: string; content_type: string };
    expect(pointer.url).toMatch(/^\/__l5e\/assets-v1\/[0-9a-f-]+\/watching-at-home\.jpg$/);
    expect(pointer.content_type).toBe("image/jpeg");
  });
  it("no screen file imports the same photo twice or uses a flagged photo", () => {
    const dir = join(process.cwd(), "src/routes");
    const flagged = /assets\/(mocktails|gameday|wedding)\.jpg|home\/(mocktails|gameday)-home/;
    for (const f of readdirSync(dir).filter((x) => x.endsWith(".tsx"))) {
      const src = readFileSync(join(dir, f), "utf8");
      expect(src, f).not.toMatch(flagged);
      const paths = [...src.matchAll(/from "(@\/assets\/[^"]+\.jpg)"/g)].map((m) => m[1]);
      expect(new Set(paths).size, f).toBe(paths.length);
    }
    for (const f of ["src/routes/pick.tsx", "src/routes/animals.tsx", "src/routes/game-plan.tsx", "src/components/MomentResult.tsx"])
      expect(readFileSync(join(process.cwd(), f), "utf8"), f).toMatch(/dedupePhotos\(/);
  });
  it("sports bar photo is used only by the 'at a sports bar' choice", () => {
    const src = readFileSync(join(process.cwd(), "src/routes/game-plan.tsx"), "utf8");
    const users = src.split("\n").filter((l) => l.includes("sportsBarImg.url"));
    expect(users).toHaveLength(1);
    expect(users[0]).toContain('value: "at a sports bar"');
    expect(users[0]).toContain('label: "Sports bar"');
    expect(users[0]).toContain("icon: Tv");
    const ideas = new Set<string>();
    for (const s of [...suggestions, ...libraryIdeas] as Array<{ id: string; image?: string }>)
      if (s.image === sportsBarImg.url) ideas.add(s.id);
    for (const p of GP_LIBRARY_PLAYS as Array<{ id: string; image?: string }>)
      if (p.image === sportsBarImg.url) ideas.add(p.id);
    expect([...ideas]).toEqual([]);
  });
  it("Restaurant on Game Plan shows the approved restaurant photo", () => {
    const src = readFileSync(join(process.cwd(), "src/routes/game-plan.tsx"), "utf8");
    const line = src.split("\n").find((l) => l.includes('value: "at a restaurant"'));
    expect(line, "restaurant option exists").toBeTruthy();
    expect(line).toContain("restaurantImg.url");
    expect(line).not.toContain("CALM_CARD");
    const pointer = JSON.parse(
      readFileSync(join(process.cwd(), "src/assets/gameday/restaurant.jpg.asset.json"), "utf8"),
    ) as { url: string; content_type: string };
    expect(pointer.url).toMatch(/^\/__l5e\/assets-v1\/[0-9a-f-]+\/restaurant\.jpg$/);
    expect(pointer.content_type).toBe("image/jpeg");
    expect(photoFor("Try a new restaurant", "", undefined)).toBe(CALM_CARD);
  });
  it("cooler photo is used only on 'Bring your own drinks and snacks'", () => {
    const users = GP_LIBRARY_PLAYS.filter((p) => p.image === "cooler").map((p) => p.id);
    expect(users).toEqual(["gp-own-cooler"]);
    for (const t of ["Bring a cooler of drinks", "Pack snacks and sparkling water", "Picnic in the park"])
      expect(photoFor(t, "", undefined)).not.toContain("bring-your-own-cooler");
  });
});

describe("Halftime lap photo", () => {
  it("is used by gd-walk-break and the Game Plan halftime lap card", () => {
    expect(libraryIdeas.filter((x) => x.image === halftimeLapImg.url).map((x) => x.id)).toEqual(["gd-walk-break"]);
    const src = readFileSync(join(process.cwd(), "src/routes/game-plan.tsx"), "utf8");
    expect(src).toMatch(/id: "gp-lap",[\s\S]*?image: halftimeLapImg\.url,/);
    expect(halftimeLapImg.url).toMatch(/^\/__l5e\/assets-v1\/[0-9a-f-]+\/halftime-lap\.jpg$/);
  });
});

describe("Walk and talk photo", () => {
  it("is used by exactly o-walk-friend", () => {
    expect(suggestions.filter((x) => x.image === walkAndTalkImg.url).map((x) => x.id)).toEqual(["o-walk-friend"]);
    expect(libraryIdeas.filter((x) => x.image === walkAndTalkImg.url).map((x) => x.id)).toEqual(["o-walk-friend"]);
    expect(walkAndTalkImg.url).toMatch(/^\/__l5e\/assets-v1\/[0-9a-f-]+\/walk-and-talk\.jpg$/);
  });
});

describe("Walk the stairs photo", () => {
  it("is used by exactly m-stairs", () => {
    expect(suggestions.filter((x) => x.image === walkTheStairsImg.url).map((x) => x.id)).toEqual(["m-stairs"]);
    expect(libraryIdeas.filter((x) => x.image === walkTheStairsImg.url).map((x) => x.id)).toEqual(["m-stairs"]);
    expect(walkTheStairsImg.url).toMatch(/^\/__l5e\/assets-v1\/[0-9a-f-]+\/walk-the-stairs\.jpg$/);
  });
});

describe("Long walk with music photo", () => {
  it("is used by exactly m-walk-hour", () => {
    expect(suggestions.filter((x) => x.image === longWalkMusicImg.url).map((x) => x.id)).toEqual(["m-walk-hour"]);
    expect(libraryIdeas.filter((x) => x.image === longWalkMusicImg.url).map((x) => x.id)).toEqual(["m-walk-hour"]);
    expect(longWalkMusicImg.url).toMatch(/^\/__l5e\/assets-v1\/[0-9a-f-]+\/long-walk-music\.jpg$/);
  });
});

describe("Long walk with music small tile", () => {
  it("shifts the photo so his face shows", () => {
    const src = readFileSync(join(process.cwd(), "src/components/visual.tsx"), "utf8");
    expect(src).toContain('it.id === "m-walk-hour" || it.id === "o-jog-easy" ? "h-full w-full object-cover object-[50%_15%]"');
  });
});

describe("Private letter photo", () => {
  it("is used by exactly c-letter", () => {
    expect(suggestions.filter((x) => x.image === privateLetterImg.url).map((x) => x.id)).toEqual(["c-letter"]);
    expect(libraryIdeas.filter((x) => x.image === privateLetterImg.url).map((x) => x.id)).toEqual(["c-letter"]);
    expect(privateLetterImg.url).toMatch(/^\/__l5e\/assets-v1\/[0-9a-f-]+\/private-letter\.jpg$/);
  });
});

describe("Easy jog photo", () => {
  it("is used by exactly o-jog-easy", () => {
    expect(suggestions.filter((x) => x.image === easyJogImg.url).map((x) => x.id)).toEqual(["o-jog-easy"]);
    expect(libraryIdeas.filter((x) => x.image === easyJogImg.url).map((x) => x.id)).toEqual(["o-jog-easy"]);
    expect(easyJogImg.url).toMatch(/^\/__l5e\/assets-v1\/[0-9a-f-]+\/easy-jog\.jpg$/);
  });
});

describe("Game highlights photo", () => {
  it("is used only by gd-highlights", () => {
    expect(libraryIdeas.filter((x) => x.image === gameHighlightsImg.url).map((x) => x.id)).toEqual(["gd-highlights"]);
    expect(gameHighlightsImg.url).toMatch(/^\/__l5e\/assets-v1\/[0-9a-f-]+\/game-highlights\.jpg$/);
  });
});

describe("Photo walk photo", () => {
  it("is used only by photo-walk", () => {
    expect(suggestions.filter((x) => x.image === photoWalkImg.url).map((x) => x.id)).toEqual(["photo-walk"]);
    expect(photoWalkImg.url).toMatch(/^\/__l5e\/assets-v1\/[0-9a-f-]+\/photo-walk\.jpg$/);
  });
});

describe("Coffee meet photo", () => {
  it("is used only by coffee-meet", () => {
    expect(suggestions.filter((x) => x.image === coffeeMeetImg.url).map((x) => x.id)).toEqual(["coffee-meet"]);
    expect(coffeeMeetImg.url).toMatch(/^\/__l5e\/assets-v1\/[0-9a-f-]+\/coffee-meet\.jpg$/);
  });
});

describe("Skate loop photo", () => {
  it("is used only by m-skate", () => {
    expect(libraryIdeas.filter((x) => x.image === skateLoopImg.url).map((x) => x.id)).toEqual(["m-skate"]);
    expect(skateLoopImg.url).toMatch(/^\/__l5e\/assets-v1\/[0-9a-f-]+\/skate-scooter-loop\.jpg$/);
  });
});

describe("Text good thing photo", () => {
  it("is used only by s-share-win", () => {
    expect(libraryIdeas.filter((x) => x.image === textGoodThingImg.url).map((x) => x.id)).toEqual(["s-share-win"]);
    expect(textGoodThingImg.url).toMatch(/^\/__l5e\/assets-v1\/[0-9a-f-]+\/text-good-thing-okay\.jpg$/);
  });
});

describe("Audiobook photo", () => {
  it("is used only by q-audiobook", () => {
    expect(libraryIdeas.filter((x) => x.image === audiobookImg.url).map((x) => x.id)).toEqual(["q-audiobook"]);
    expect(audiobookImg.url).toMatch(/^\/__l5e\/assets-v1\/[0-9a-f-]+\/audiobook\.jpg$/);
  });
});

describe("Seated stretches photo", () => {
  it("is used only by m-chair-moves", () => {
    expect(libraryIdeas.filter((x) => x.image === seatedStretchesImg.url).map((x) => x.id)).toEqual(["m-chair-moves"]);
    expect(seatedStretchesImg.url).toMatch(/^\/__l5e\/assets-v1\/[0-9a-f-]+\/seated-stretch-desk\.jpg$/);
  });
});

describe("Hot cocoa photo", () => {
  it("only the Hot cocoa idea uses the approved photo", async () => {
    const lib = await import("@/lib/library/shared");
    const all = Object.values(lib).filter(Array.isArray).flat() as { id: string; image: string }[];
    const users = [...new Set(all.filter((s) => String(s.image).includes("hot-cocoa")).map((s) => s.id))];
    expect(users).toEqual(["d-hot-cocoa"]);
    const { drinks, simpleDrinks } = await import("@/lib/drinks");
    const drinkUsers = [...new Set([...drinks, ...simpleDrinks].filter((d) => d.image.includes("hot-cocoa")).map((d) => d.id))];
    expect(drinkUsers).toEqual(["hot-cocoa"]);
    const ptr = JSON.parse(readFileSync(join(process.cwd(), "src/assets/drinks/hot-cocoa.jpg.asset.json"), "utf8"));
    expect(ptr.url).toMatch(/^\/__l5e\/assets-v1\/[0-9a-f-]+\/hot-cocoa\.jpg$/);
    expect(photoFor("Hot cocoa", "", undefined)).not.toContain("hot-cocoa");
  });
});

describe("Go bowling caption", () => {
  it("reads 'fun with friends' and no built-in caption mentions alcohol", async () => {
    const { suggestions } = await import("@/lib/activity-images");
    expect(suggestions.find((s) => s.id === "bowling")?.caption).toBe("60 min · loud, easy, fun with friends");
    expect(suggestions.filter((s) => /alcohol/i.test(s.caption ?? "")).map((s) => s.id)).toEqual([]);
  });
});

describe("Pickleball photo", () => {
  it("only 'pickleball' uses the approved photo", async () => {
    const { suggestions } = await import("@/lib/activity-images");
    const ptr = JSON.parse(readFileSync(join(process.cwd(), "src/assets/activities/pickleball-court.jpg.asset.json"), "utf8"));
    expect([...new Set(suggestions.filter((s) => s.image === ptr.url).map((s) => s.id))]).toEqual(["pickleball"]);
  });
});

describe("Video call photo", () => {
  it("is used only by s-video-call, and the voice-note card keeps its own picture", () => {
    expect(libraryIdeas.filter((x) => x.image === videoCallImg.url).map((x) => x.id)).toEqual(["s-video-call"]);
    expect(videoCallImg.url).toMatch(/^\/__l5e\/assets-v1\/[0-9a-f-]+\/video-call\.jpg$/);
    expect(libraryIdeas.find((x) => x.id === "s-voice-note")?.image).not.toBe(videoCallImg.url);
  });
});

describe("Old photos picture", () => {
  it("is used only by c-phone-photos", () => {
    expect(libraryIdeas.filter((x) => x.image === oldPhotosImg.url).map((x) => x.id)).toEqual(["c-phone-photos"]);
    expect(oldPhotosImg.url).toMatch(/^\/__l5e\/assets-v1\/[0-9a-f-]+\/old-photos\.jpg$/);
  });
});

describe("Frisbee photo", () => {
  it("is used only by m-hula", () => {
    expect(libraryIdeas.filter((x) => x.image === frisbeeDogImg.url).map((x) => x.id)).toEqual(["m-hula"]);
    expect(frisbeeDogImg.url).toMatch(/^\/__l5e\/assets-v1\/[0-9a-f-]+\/frisbee-dog\.jpg$/);
  });
});

describe("Couple gardening photo", () => {
  it("is used only by o-garden", () => {
    expect(libraryIdeas.filter((x) => x.image === coupleGardenImg.url).map((x) => x.id)).toEqual(["o-garden"]);
    expect(coupleGardenImg.url).toMatch(/\/couple-garden\.jpg$/);
  });
});

describe("c-collage photo", () => {
  it("is used only by c-collage", () => {
    expect(libraryIdeas.filter((x) => x.image === collageSunflowerImg.url).map((x) => x.id)).toEqual(["c-collage"]);
    expect(collageSunflowerImg.url).toMatch(/\/collage-sunflower\.jpg$/);
  });
});

describe("s-class photo", () => {
  it("is used only by s-class", () => {
    expect(libraryIdeas.filter((x) => x.image === beginnerClassImg.url).map((x) => x.id)).toEqual(["s-class"]);
    expect(beginnerClassImg.url).toMatch(/\/beginner-class-spanish\.jpg$/);
  });
});

describe("Approved mocktails import exception", () => {
  const blocked = [
    'import x from "@/assets/mocktails.jpg";',
    "gameday.jpg",
    "wedding.jpg",
    "mocktails-home",
    "gameday-home",
    'from "@/assets/activities/party-mocktails.jpg.asset.json"',
  ];

  it("text containing only the exact approved import passes", () => {
    expect(withoutApprovedImport(APPROVED_MOCKTAILS_IMPORT)).not.toMatch(bad);
    expect(withoutApprovedImport(`import hostMocktailsImg ${APPROVED_MOCKTAILS_IMPORT};`)).not.toMatch(bad);
  });

  it("every other prohibited name is still blocked", () => {
    for (const t of blocked) expect(withoutApprovedImport(t), t).toMatch(bad);
  });

  it("the approved import next to a blocked name is still blocked", () => {
    const text = `import hostMocktailsImg ${APPROVED_MOCKTAILS_IMPORT};\nimport x from "@/assets/mocktails.jpg";`;
    expect(withoutApprovedImport(text)).toMatch(bad);
  });

  it("the Game Plan screen uses the approved import exactly once and nothing else is blocked", () => {
    const src = readFileSync(join(process.cwd(), "src/routes/game-plan.tsx"), "utf8");
    expect(src.split(APPROVED_MOCKTAILS_IMPORT).length - 1).toBe(1);
    expect(withoutApprovedImport(src)).not.toMatch(bad);
  });
});
