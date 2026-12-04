import { describe, it, expect } from "vitest";
import { suggestions } from "@/lib/activity-images";
import { libraryIdeas } from "@/lib/library/shared";
import movieFriendImg from "@/assets/activities/movie-friend.jpg.asset.json";
import soundBathImg from "@/assets/activities/sound-bath.jpg.asset.json";
import scorePredictionImg from "@/assets/activities/score-prediction.jpg.asset.json";
import shootHoopsImg from "@/assets/activities/shoot-hoops.jpg.asset.json";
import cozyGamingImg from "@/assets/activities/cozy-gaming.jpg.asset.json";
import voiceNoteWindowImg from "@/assets/activities/voice-note-window.jpg.asset.json";

const all = [...new Map([...suggestions, ...libraryIdeas].map((x) => [x.id, x])).values()];
describe("Dec 4 teal-card photos", () => {
  it.each([
    ["s-movie-friend", movieFriendImg.url],
    ["q-sound-bath", soundBathImg.url],
    ["shoot-hoops", shootHoopsImg.url],
    ["gd-predict", scorePredictionImg.url],
    ["controller-hour", cozyGamingImg.url],
    ["s-voice-note", voiceNoteWindowImg.url],
  ])("%s uses its own photo only", (id, url) => {
    expect(all.filter((x) => x.image === url).map((x) => x.id)).toEqual([id]);
  });
});
