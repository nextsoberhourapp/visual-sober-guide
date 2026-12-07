import seatedStretchesImg from "@/assets/activities/seated-stretch-desk.jpg.asset.json";
import videoCallImg from "@/assets/activities/video-call.jpg.asset.json";
import voiceNoteWindowImg from "@/assets/activities/voice-note-window.jpg.asset.json";
import audiobookImg from "@/assets/activities/audiobook.jpg.asset.json";
import textGoodThingImg from "@/assets/activities/text-good-thing-okay.jpg.asset.json";
import skateLoopImg from "@/assets/activities/skate-scooter-loop.jpg.asset.json";
import easyJogImg from "@/assets/activities/easy-jog.jpg.asset.json";
import privateLetterImg from "@/assets/activities/private-letter.jpg.asset.json";
import longWalkMusicImg from "@/assets/activities/long-walk-music.jpg.asset.json";
import walkTheStairsImg from "@/assets/activities/walk-the-stairs.jpg.asset.json";
import walkAndTalkImg from "@/assets/activities/walk-and-talk.jpg.asset.json";
import gameHighlightsImg from "@/assets/activities/game-highlights.jpg.asset.json";
import halftimeLapImg from "@/assets/activities/halftime-lap.jpg.asset.json";
import pickupGameImg from "@/assets/activities/pickup-game.jpg.asset.json";
import staffedPoolImg from "@/assets/activities/staffed-pool.jpg.asset.json";
import shadowboxImg from "@/assets/activities/shadowbox.jpg.asset.json";
import danceThreeSongsImg from "@/assets/activities/dance-three-songs.jpg.asset.json";
import coldWaterImg from "@/assets/activities/cold-water.jpg.asset.json";
import karaokeHomeImg from "@/assets/activities/karaoke-home.jpg.asset.json";
import cakeNightImg from "@/assets/activities/cake-night.jpg.asset.json";
import sayGoodThingImg from "@/assets/activities/say-one-good-thing.jpg.asset.json";
import tidySurfaceImg from "@/assets/activities/tidy-surface.jpg.asset.json";
import smoothieImg from "@/assets/activities/smoothie.jpg.asset.json";
import { CALM_CARD } from "@/lib/calm-card";
import puzzleImg from "@/assets/activities/puzzle.jpg.asset.json";
import boardGameImg from "@/assets/activities/board-game-together.jpg.asset.json";
import cookingTogetherImg from "@/assets/activities/cooking-together.jpg.asset.json";
import hostMocktailsImg from "@/assets/activities/host-mocktails.jpg.asset.json";
import spanishLanguageStudyImg from "@/assets/activities/spanish-language-study.jpg.asset.json";
import warmShowerImg from "@/assets/activities/warm-shower.jpg.asset.json";
import windowSkyImg from "@/assets/activities/window-sky.jpg.asset.json";
import feetUpImg from "@/assets/activities/feet-up.jpg.asset.json";
import threeStarsImg from "@/assets/activities/three-stars.jpg.asset.json";
import learnASongImg from "@/assets/activities/learn-a-song.jpg.asset.json";
import sparklingFruitImg from "@/assets/activities/sparkling-fruit.jpg.asset.json";
import moviesAloneImg from "@/assets/activities/movies-alone.jpg.asset.json";
import collageSunflowerImg from "@/assets/activities/collage-sunflower.jpg.asset.json";
import beginnerClassImg from "@/assets/activities/beginner-class-spanish.jpg.asset.json";
import coupleGardenImg from "@/assets/activities/couple-garden.jpg.asset.json";
import frisbeeDogImg from "@/assets/activities/frisbee-dog.jpg.asset.json";
import oldPhotosImg from "@/assets/activities/old-photos.jpg.asset.json";
import movieFriendImg from "@/assets/activities/movie-friend.jpg.asset.json";
import soundBathImg from "@/assets/activities/sound-bath.jpg.asset.json";
import scorePredictionImg from "@/assets/activities/score-prediction.jpg.asset.json";
import stadiumFoodRunImg from "@/assets/activities/stadium-food-run.jpg.asset.json";
import snackDutyTableImg from "@/assets/activities/snack-duty-table-nosign.jpg.asset.json";
import chairYogaSideStretchImg from "@/assets/activities/chair-yoga-side-stretch.jpg.asset.json";
import paintingClassDoodlesImg from "@/assets/activities/painting-class-doodles.jpg.asset.json";
import fixOneThingImg from "@/assets/activities/grill-repair.jpg.asset.json";
import bakeCookiesImg from "@/assets/activities/bake-cookies.jpg.asset.json";
import rearrangeShelfImg from "@/assets/activities/rearrange-shelf.jpg.asset.json";
import teaMomentImg from "@/assets/activities/tea-moment.jpg.asset.json";
import teaAisleImg from "@/assets/activities/tea-aisle.jpg.asset.json";
import icedTea from "@/assets/drinks/iced-tea.jpg";
import art from "@/assets/art.jpg";
import support from "@/assets/support.jpg";
import steps from "@/assets/steps.jpg";
import walk from "@/assets/walk.jpg";
import outside from "@/assets/outside.jpg";
import breathe from "@/assets/breathe.jpg";
import stretch from "@/assets/stretch.jpg";
import drive from "@/assets/drive.jpg";
import gym from "@/assets/gym.jpg";
import coffee from "@/assets/coffee.jpg";
import hotCocoaImg from "@/assets/drinks/hot-cocoa.jpg.asset.json";
import miniGolfImg from "@/assets/activities/mini-golf.jpg.asset.json";
import type { Suggestion } from "@/lib/profile";
import { idea } from "./define";

const A = { activeOnly: true } as const;
const D = { dest: true } as const;
const DA = { dest: true, activeOnly: true } as const;

export const quietIdeas: Suggestion[] = [
  idea("quiet", "q-body-scan", "Slow body scan", "Lie down, notice your feet, work up", 15, "low", "home", "solo", "free", breathe),
  idea("quiet", "q-cold-water", "Splash cool water on your face", "Run the tap cool, splash gently, pat dry", 5, "low", "home", "solo", "free", coldWaterImg.url),
  idea("quiet", "q-shower-reset", "Warm shower", "Phone in another room, water warm, not hot", 15, "low", "home", "solo", "free", warmShowerImg.url),
  idea("quiet", "q-window-sky", "Watch the sky for five", "Find a window, count clouds or lights", 5, "low", "home", "solo", "free", windowSkyImg.url),
  idea("quiet", "q-floor-stretch", "Put your feet up", "Recline with your feet on a cushion or couch arm", 15, "low", "home", "solo", "free", feetUpImg.url),
  idea("quiet", "q-tea-ritual", "Make tea and drink it slowly", "Kettle on, no screen until the cup's empty", 15, "low", "home", "solo", "free", teaMomentImg.url),
  idea("quiet", "q-audiobook", "Start an audiobook chapter", "Pick one, lie back, just listen", 30, "low", "home", "solo", "free", audiobookImg.url),
  idea("quiet", "q-tidy-one", "Tidy one small surface", "Clear one table, nothing else", 15, "low", "home", "solo", "free", tidySurfaceImg.url),
  idea("quiet", "q-puzzle", "Do a puzzle", "Crossword, sudoku or solitaire", 30, "low", "home", "solo", "free", puzzleImg.url),
  idea("quiet", "q-brain-dump", "Write down what's loud in your head", "One page, then close the notebook", 15, "low", "home", "solo", "free", art),
  idea("quiet", "q-nap-reset", "Lie down for twenty minutes", "Timer on, lights low", 30, "low", "home", "solo", "free", breathe),
  idea("quiet", "q-sound-bath", "Rain or ocean sounds, eyes closed", "Headphones on, volume low", 15, "low", "home", "solo", "free", soundBathImg.url),
  idea("quiet", "q-five-senses", "Name five things you can see", "Then four you can hear, three you can touch", 5, "low", "home", "solo", "free", breathe),
  idea("quiet", "q-movies-alone", "Go to the movies alone", "Pick the showtime first, then go", 60, "low", "out", "solo", "cheap", moviesAloneImg.url),
];

export const outsideIdeas: Suggestion[] = [
  idea("outside", "o-porch-sunset", "Watch the light change outside", "Step out, stay until it shifts", 15, "low", "out", "solo", "free", outside),
  idea("outside", "o-new-street", "Walk a new block nearby", "Stay on a familiar, well-lit, busy route", 30, "med", "out", "solo", "free", steps),
  idea("outside", "o-bench-sit", "Sit on a bench and people-watch", "Find the nearest bench, phone away", 15, "low", "out", "solo", "free", outside),
  idea("outside", "o-stargaze", "Look for three stars", "Step outside after dark, look up", 15, "low", "out", "solo", "free", threeStarsImg.url),
  idea("outside", "o-garden", "Tend your plants", "Water them or trim dead leaves, seated is fine", 15, "low", "home", "solo", "free", coupleGardenImg.url),
  idea("outside", "o-park-loop", "Walk a loop in a park", "Pick the park first, then go", 30, "med", "out", "solo", "free", walk, D),
  idea("outside", "o-walk-friend", "Walk and talk with someone", 'Text one person: "walk?"', 30, "med", "out", "people", "free", walkAndTalkImg.url),
  idea("outside", "o-jog-easy", "Easy jog, walk when you need", "Shoes on, out the door", 15, "high", "out", "solo", "free", easyJogImg.url, A),
  idea("outside", "o-scenic-spot", "Sit somewhere with a view", "Pick the spot first, then go", 60, "low", "out", "solo", "free", drive, D),
  idea("outside", "o-sunrise-walk", "Early morning walk", "Head out once it's light", 30, "med", "out", "solo", "free", walk),
];

export const creativeIdeas: Suggestion[] = [
  idea("creative", "c-doodle", "Fill a page with doodles", "Any pen, any paper", 15, "low", "home", "solo", "free", paintingClassDoodlesImg.url),
  idea("creative", "c-learn-song", "Learn one song", "Play it, sing it, or follow an app or tutorial", 30, "med", "home", "solo", "free", learnASongImg.url),
  idea("creative", "c-rearrange", "Rearrange one shelf or corner", "Small, light things only", 30, "low", "home", "solo", "free", rearrangeShelfImg.url),
  idea("creative", "c-collage", "Make a collage", "Old magazines, scissors, glue", 30, "low", "home", "solo", "cheap", collageSunflowerImg.url),
  idea("creative", "c-letter", "Write a private letter", 'Start with "Here\'s what I want to say"', 15, "low", "home", "solo", "free", privateLetterImg.url),
  idea("creative", "c-bake", "Bake something simple", "Pick a recipe with five ingredients", 60, "med", "home", "solo", "cheap", bakeCookiesImg.url),
  idea("creative", "c-fix-thing", "Fix one broken thing", "That drawer, that button, that hinge", 30, "med", "home", "solo", "free", fixOneThingImg.url),
  idea("creative", "c-lego", "Build something with your hands", "Blocks, a model, or a kit", 60, "low", "home", "solo", "cheap", art),
  idea("creative", "c-phone-photos", "Look through old photos", "No deleting today; save favorites to an album", 15, "low", "home", "solo", "free", oldPhotosImg.url),
  idea("creative", "c-learn-words", "Learn ten words in a new language", "Pick a free app or a video", 15, "low", "home", "solo", "free", spanishLanguageStudyImg.url),
];

export const socialIdeas: Suggestion[] = [
  idea("social", "s-cake-night", "Celebrate with dessert", "Pick a treat, invite one person", 60, "med", "home", "people", "cheap", cakeNightImg.url),
  idea("social", "s-board-game", "Play a game or puzzle together", "Text one person, set it up", 60, "low", "home", "people", "free", boardGameImg.url),
  idea("social", "s-cook-together", "Cook dinner with someone", "Pick one dish together", 60, "med", "home", "people", "cheap", cookingTogetherImg.url),
  idea("social", "s-video-call", "Video call someone you miss", 'Send "free for 15?"', 15, "low", "home", "people", "free", videoCallImg.url),
  idea("social", "s-movie-friend", "Movie night with a friend", "Pick the film before they arrive", 60, "low", "home", "people", "free", movieFriendImg.url),
  idea("social", "s-karaoke-home", "Karaoke in the living room", 'Search "karaoke" plus any song', 30, "med", "home", "people", "free", karaokeHomeImg.url),
  idea("social", "s-mini-golf", "Mini golf", "Pick the place first, then go", 60, "med", "out", "people", "cheap", miniGolfImg.url, D),
  idea("social", "s-class", "Try a beginner class", "Pick the class first: dance, art or cooking", 60, "med", "out", "people", "cheap", beginnerClassImg.url, D),
  idea("social", "s-group-walk", "Join a group walk or run", "Look one up, show up", 60, "med", "out", "people", "free", walk, D),
  idea("social", "s-toast-alt", "Say one good thing out loud", "At home, with whoever's there", 5, "low", "home", "people", "free", sayGoodThingImg.url),
  idea("social", "s-voice-note", "Send someone a voice note", "Thirty seconds, say how you're doing", 5, "low", "home", "people", "free", voiceNoteWindowImg.url),
  idea("social", "s-share-win", "Text someone one good thing", "One line about your day", 5, "low", "home", "people", "free", textGoodThingImg.url),
];

export const moveIdeas: Suggestion[] = [
  idea("move", "m-dance", "Dance to three songs", "Volume up, door closed", 15, "high", "home", "solo", "free", danceThreeSongsImg.url),
  idea("move", "m-stairs", "Walk the stairs slowly", "Hold the rail, stop whenever you need", 15, "med", "home", "solo", "free", walkTheStairsImg.url, A),
  idea("move", "m-chair-moves", "Seated stretches", "Roll shoulders, reach up, twist", 5, "low", "home", "solo", "free", seatedStretchesImg.url),
  idea("move", "m-jump-rope", "March in place", "Lift your knees to music; jump rope if you like", 15, "med", "home", "solo", "free", gym),
  idea("move", "m-bodyweight", "Chair and wall moves", "Sit-to-stand from a chair, push-ups against the wall", 15, "med", "home", "solo", "free", gym),
  idea("move", "m-hula", "Toss a frisbee or ball with someone", "Grab whatever's around", 15, "med", "out", "people", "free", frisbeeDogImg.url),
  idea("move", "m-walk-hour", "Long walk with music", "One ear free, volume low enough to hear traffic", 60, "med", "out", "solo", "free", longWalkMusicImg.url),
  idea("move", "m-skate", "Skate or scooter loop", "Helmet on, smooth path, easy pace", 30, "high", "out", "solo", "free", skateLoopImg.url, A),
  idea("move", "m-yoga-gentle", "Gentle or chair yoga", 'Search "gentle yoga" or "chair yoga"', 15, "low", "home", "solo", "free", chairYogaSideStretchImg.url),
  idea("move", "m-shadowbox", "Shadowbox to music", "Fists loose, light and quick", 15, "high", "home", "solo", "free", shadowboxImg.url),
  idea("move", "m-swim-out", "Swim at a staffed pool", "Pick a pool with a lifeguard first, then go", 60, "med", "out", "solo", "cheap", staffedPoolImg.url, DA),
  idea("move", "m-pickup-game", "Join a pickup game", "Pick the court first, then go", 60, "high", "out", "people", "free", pickupGameImg.url, DA),
];

export const drinkIdeas: Suggestion[] = [
  idea("drink", "d-iced-tea", "Brew a pitcher of iced tea", "Kettle on, ice ready", 15, "low", "home", "solo", "cheap", icedTea),
  idea("drink", "d-hot-cocoa", "Hot cocoa, done properly", "Any milk, slow heat", 5, "low", "home", "solo", "cheap", hotCocoaImg.url),
  idea("drink", "d-smoothie", "Blend a fruit smoothie", "Frozen fruit, splash of juice", 5, "low", "home", "solo", "cheap", smoothieImg.url),
  idea("drink", "d-sparkling-mix", "Sparkling water with fruit", "Slice whatever's in the fridge", 5, "low", "home", "solo", "free", sparklingFruitImg.url),
  idea("drink", "d-new-tea", "Try a tea you've never had", "Steep it, sip it slow", 5, "low", "home", "solo", "cheap", teaAisleImg.url),
  idea("drink", "d-cold-brew", "Make cold brew for tomorrow", "Grounds, water, fridge", 5, "low", "home", "solo", "cheap", coffee),
  idea("drink", "d-host-drinks", "Make mocktails for everyone", "One recipe, enough for the room", 15, "low", "home", "people", "cheap", hostMocktailsImg.url),
];

export const gamedayIdeas: Suggestion[] = [
  idea("gameday", "gd-snack-duty", "Run snack duty", "You own the food table", 15, "med", "home", "people", "cheap", stadiumFoodRunImg.url),
  idea("gameday", "gd-predict", "Write your score prediction", "Paper on the fridge, winner picks the next game", 5, "low", "home", "people", "free", scorePredictionImg.url),
  idea("gameday", "gd-walk-break", "Walk at halftime", "Back by the second half", 15, "med", "out", "solo", "free", halftimeLapImg.url),
  idea("gameday", "gd-highlights", "Watch game highlights", "One recap, then decide what's next", 15, "low", "home", "solo", "free", gameHighlightsImg.url),
  idea("gameday", "gd-take-snacks", "Take snacks to your meeting", "Grab chips and water, carry them in", 15, "med", "out", "people", "cheap", snackDutyTableImg.url),
];

/** Every new shared-pool idea from the library pass. */
export const libraryIdeas: Suggestion[] = [
  ...quietIdeas,
  ...outsideIdeas,
  ...creativeIdeas,
  ...socialIdeas,
  ...moveIdeas,
  ...drinkIdeas,
  ...gamedayIdeas,
];
