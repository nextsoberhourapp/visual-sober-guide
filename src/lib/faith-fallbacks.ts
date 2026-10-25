import { pickScriptureCandidates } from "./scriptures";

export type FaithCard = {
  id: string;
  title: string;
  why: string;
  firstStep: string;
  steps: string[];
  cat: "faith";
  minutes: number;
  quote: string | null;
  quoteSource: string | null;
};

type Seed = { title: string; why: string; steps: string[] };

/** Hand-written, always-available ideas. One still, one creative, one outdoors, one service, one wildcard. */
const seeds: Record<string, Record<"low" | "med" | "high", Seed[]>> = {
  encouragement: {
    low: [
      { title: "One candle, one breath", why: "A small light gives this minute somewhere to land.", steps: ["Light one candle or lamp.", "Watch the flame, breathe slow.", "Name one thing you survived."] },
      { title: "Letter to future you", why: "Writing it down makes tomorrow feel real.", steps: ["Grab paper or your notes app.", "Write three lines to next-week you.", "Sign it and keep it."] },
      { title: "Window sky watch", why: "Looking up widens a narrow moment.", steps: ["Sit by the biggest window.", "Find three shapes in the sky.", "Stay until one changes."] },
      { title: "Send one good word", why: "Encouragement lands twice when you give it.", steps: ["Pick someone having a hard week.", "Text them one honest sentence.", "Put the phone down after."] },
      { title: "Name five wins", why: "Your record is longer than tonight.", steps: ["Say five things you got right today.", "Count them on your fingers.", "Say the last one twice."] },
    ],
    med: [
      { title: "Slow block walk", why: "Movement moves the feeling with it.", steps: ["Shoes on, no destination.", "Walk one block, notice five sounds.", "Turn around when you feel steadier."] },
      { title: "Draw one steady thing", why: "Hands busy, mind quieter.", steps: ["Pick one steady thing near you.", "Draw it badly on purpose.", "Add one word underneath."] },
      { title: "Clear one surface", why: "A clear surface clears the head.", steps: ["Pick one small surface.", "Clear it completely.", "Stand back and look at it."] },
      { title: "Say three thank-yous", why: "Saying it out loud makes it stick.", steps: ["Step outside for two minutes.", "Say three thank-yous out loud.", "Come back in warmer."] },
      { title: "Play the old song", why: "Music remembers who you were before tonight.", steps: ["Find a song from a good year.", "Play it standing up.", "Let the next one play too."] },
    ],
    high: [
      { title: "Fast walk, big loop", why: "Burn the edge off, come back clear.", steps: ["Pick a 15-minute loop.", "Walk it faster than comfortable.", "Finish with three slow breaths."] },
      { title: "Stairs and sky", why: "Effort plus a view can help reset the moment.", steps: ["Find stairs or a hill.", "Climb until your legs talk.", "Stop at the top and look out."] },
      { title: "Build something small", why: "Making beats waiting.", steps: ["Find wood, cardboard or clay.", "Make one small thing.", "Leave it somewhere you'll see it."] },
      { title: "Haul it out", why: "Physical service resets the night.", steps: ["Grab a bag.", "Clear litter on one street.", "Wash up and stretch."] },
      { title: "Sunrise plan", why: "Something to get up for changes tonight.", steps: ["Pick a spot for sunrise.", "Set the alarm now.", "Lay out clothes by the door."] },
    ],
  },
  "prayer or reflection": {
    low: [
      { title: "Breath prayer", why: "Four words are enough.", steps: ["Sit, hands open on your knees.", "Breathe in two words, out two.", "Repeat ten times."] },
      { title: "Three-line journal", why: "Short and honest beats long and polished.", steps: ["Write what's heavy.", "Write what's good.", "Write what you need."] },
      { title: "Read one line slowly", why: "One line read four times goes deeper.", steps: ["Read the passage above.", "Read it again, slower.", "Sit quietly for one minute."] },
      { title: "Name one person", why: "Holding someone else loosens your grip.", steps: ["Think of one person you love.", "Say a quiet word for them.", "Send them a heart if you want."] },
      { title: "Lights out, five minutes", why: "Dark and quiet is its own answer.", steps: ["Turn off the lights.", "Set a five-minute timer.", "Just sit until it rings."] },
    ],
    med: [
      { title: "Walk and think", why: "Some prayers work better with feet moving.", steps: ["Walk slowly, phone away.", "Think one question per block.", "Come home with one answer."] },
      { title: "Write ten good things", why: "Ten items is longer than you think.", steps: ["Write ten small good things.", "Circle the smallest one.", "Say why it matters."] },
      { title: "Tidy one corner", why: "Care for a room is care for yourself.", steps: ["Pick one corner.", "Tidy it slowly and well.", "Sit in it when done."] },
      { title: "Handwrite the passage", why: "Writing it slows it down.", steps: ["Copy the line above by hand.", "Underline one word.", "Keep the paper visible."] },
      { title: "Step outside and listen", why: "Silence outside is different from inside.", steps: ["Stand outside for five minutes.", "Name every sound you hear.", "Breathe once for each."] },
    ],
    high: [
      { title: "Hill walk, one question", why: "Effort makes room for the real question.", steps: ["Walk uphill twenty minutes.", "Carry one question up.", "Say the answer out loud."] },
      { title: "Long loop, no music", why: "No audio, no scrolling — just you.", steps: ["Leave the headphones home.", "Walk a long familiar loop.", "Notice five new things."] },
      { title: "Watch the water", why: "Moving water settles a moving mind.", steps: ["Get to a river, lake or fountain.", "Watch it for ten minutes.", "Throw one stone, name what it is."] },
      { title: "Move hard, then sit", why: "Body first, quiet second.", steps: ["Move hard for ten minutes.", "Then sit completely still.", "Stay for five more."] },
      { title: "Stars before bed", why: "Perspective is free and overhead.", steps: ["Go where it's darkest nearby.", "Look up for five minutes.", "Say one honest sentence."] },
    ],
  },
  "spiritual guidance": {
    low: [
      { title: "One question, one page", why: "Naming the question is most of the work.", steps: ["Write your real question.", "Fill the page with anything.", "Underline the truest line."] },
      { title: "Ask someone wiser", why: "Guidance often arrives as a person.", steps: ["Think of one steady person.", "Send them your question.", "Wait without checking twice."] },
      { title: "Read an old note", why: "Past you knew something.", steps: ["Find an old journal or photo.", "Read or look for five minutes.", "Write what you'd say back."] },
      { title: "List both choices", why: "Seeing both sides quiets the loop.", steps: ["Write both options at the top.", "Three lines under each.", "Circle the one you'd choose at sunrise."] },
      { title: "Sit with the line", why: "Answers come slower than questions.", steps: ["Read the line above once.", "Close your eyes for two minutes.", "Write the first thought that stayed."] },
    ],
    med: [
      { title: "Walk it out loud", why: "Talking to yourself works when you're walking.", steps: ["Walk and speak the problem aloud.", "Keep going until it gets boring.", "Turn back with one next step."] },
      { title: "Map the next week", why: "Guidance turns into a calendar.", steps: ["Write the next seven days.", "Put one good thing in each.", "Protect the first one."] },
      { title: "Visit a quiet place", why: "A different room changes the answer.", steps: ["Go to a library, chapel or park bench.", "Sit fifteen minutes.", "Leave with one decision."] },
      { title: "Ask, then serve", why: "Clarity often shows up while helping.", steps: ["Do one small thing for someone.", "Don't mention it.", "Notice how the question feels after."] },
      { title: "Draw the crossroads", why: "Pictures say what lists can't.", steps: ["Draw two paths on paper.", "Label what's at the end of each.", "Mark where you're standing."] },
    ],
    high: [
      { title: "Hike with one question", why: "Long effort, long clarity.", steps: ["Pick a trail or long street.", "Hike thirty minutes with the question.", "Decide before you get back."] },
      { title: "Sunrise decision", why: "Morning answers differ from midnight ones.", steps: ["Set the alarm for first light.", "Get outside with the question.", "Write the answer where you stand."] },
      { title: "Work then decide", why: "Move the body, then move the choice.", steps: ["Do something physical for fifteen minutes.", "Shower or wash your face.", "Say the decision out loud."] },
      { title: "Give an hour", why: "Serving reorders your priorities fast.", steps: ["Pick a place that needs hands.", "Message them tonight.", "Put the shift in your calendar."] },
      { title: "Camp-out plan", why: "A trip to look forward to guides the week.", steps: ["Pick a spot within an hour.", "List three things to pack.", "Set the date now."] },
    ],
  },
  "a faith-based activity": {
    low: [
      { title: "Paint one small square", why: "Making something is its own prayer.", steps: ["Any paint, pen or crayon.", "Fill one small square with color.", "Give it a one-word title."] },
      { title: "Write three thank-yous", why: "Gratitude on paper travels.", steps: ["Three names, three sentences.", "Send or post one.", "Keep the other two."] },
      { title: "Seed on the sill", why: "Tending something small steadies you.", steps: ["Plant a seed, bean or cutting.", "Water it, set it in light.", "Check it tomorrow."] },
      { title: "Sort a box to give", why: "Giving away lightens the room.", steps: ["Fill one bag with things to donate.", "Set it by the door.", "Drop it off this week."] },
      { title: "Make a small altar", why: "One corner that means something.", steps: ["Clear a shelf or windowsill.", "Put three meaningful things on it.", "Sit in front of it a minute."] },
    ],
    med: [
      { title: "Cook for a neighbor", why: "Hands, warmth, someone else's night.", steps: ["Make an extra portion of anything.", "Knock or leave it with a note.", "Head home without waiting."] },
      { title: "Photo walk of good things", why: "Looking for beauty finds it.", steps: ["Walk twenty minutes.", "Photograph ten beautiful details.", "Pick your favorite and keep it."] },
      { title: "Fix one broken thing", why: "Repair is a quiet kind of faith.", steps: ["Find something small that's broken.", "Repair it properly.", "Put it back where it belongs."] },
      { title: "Write and mail a card", why: "Paper mail still means something.", steps: ["Write a real card to someone.", "Address and stamp it.", "Walk it to the mailbox."] },
      { title: "Sing or play out loud", why: "Sound moves what silence can't.", steps: ["Pick a song that means something.", "Sing or play it fully.", "Sit quiet for a minute after."] },
    ],
    high: [
      { title: "Sunrise trail", why: "Creation looks best before the world starts.", steps: ["Pick a trail tonight.", "Set the alarm for first light.", "Walk it slow and look up."] },
      { title: "Volunteer shift", why: "Service turns a hard night into use.", steps: ["Find a shelter, kitchen or park group.", "Sign up for one shift.", "Tell one person you're going."] },
      { title: "Build a bird box", why: "Making something for another life.", steps: ["Gather wood, nails, a saw.", "Build a simple box.", "Hang it before dark tomorrow."] },
      { title: "Clean a public space", why: "Leave one place better than found.", steps: ["Take gloves and a bag.", "Clear one park corner or verge.", "Photograph the before and after."] },
      { title: "Overnight under sky", why: "Big sky, small worries.", steps: ["Plan a camp or backyard night.", "Pack a bag now.", "Set the date within two weeks."] },
    ],
  },
};

/** Always-available uplifting deck used when the AI is busy or empty. */
export function faithFallbackCards(opts: {
  intent: string;
  tradition: string | null;
  moment?: string | null;
  energy: string;
  readingStyle?: string | null;
  minutes: number;
}): FaithCard[] {
  const tier: "low" | "med" | "high" =
    opts.energy === "low" || opts.energy === "high"
      ? opts.energy
      : "med";
  const set =
    seeds[opts.intent]?.[tier] ?? seeds["encouragement"]![tier] ?? [];

  const verses = pickScriptureCandidates({
    tradition: opts.tradition,
    intent: opts.intent,
    moment: opts.moment ?? null,
    energy: opts.energy,
    readingStyle: opts.readingStyle ?? null,
    limit: set.length,
  });

  return set.map((s, n) => {
    const v = verses[n] ?? null;
    return {
      id: `fb-${opts.intent}-${tier}-${n}`,
      title: s.title,
      why: s.why,
      firstStep: s.steps[0] ?? "",
      steps: s.steps,
      cat: "faith" as const,
      minutes: opts.minutes,
      quote: v ? v.text : null,
      quoteSource: v ? v.source : null,
    };
  });
}
