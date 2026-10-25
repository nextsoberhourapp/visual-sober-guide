import { pickSecularCandidates } from "./secular-quotes";

export type SecularCard = {
  id: string;
  title: string;
  why: string;
  firstStep: string;
  steps: string[];
  cat: "quiet";
  minutes: number;
  quote: string | null;
  quoteSource: string | null;
};

type Seed = { title: string; why: string; steps: string[] };

/** Always-available, fully secular ideas. No prayer, scripture or faith language. */
const seeds: Record<string, Record<"low" | "med" | "high", Seed[]>> = {
  "encourage me": {
    low: [
      { title: "Name five wins", why: "Your record is longer than tonight.", steps: ["Say five things you got right today.", "Count them on your fingers.", "Say the last one twice."] },
      { title: "Letter to future you", why: "Writing it down makes tomorrow feel real.", steps: ["Grab paper or your notes app.", "Write three lines to next-week you.", "Sign it and keep it."] },
      { title: "Play the old song", why: "Music remembers who you were before tonight.", steps: ["Find a song from a good year.", "Play it loud enough to feel.", "Let the next one play too."] },
      { title: "Send one good word", why: "Encouragement lands twice when you give it.", steps: ["Pick someone having a hard week.", "Text them one honest sentence.", "Put the phone down after."] },
      { title: "Window sky watch", why: "Looking up widens a narrow moment.", steps: ["Sit by the biggest window.", "Find three shapes in the sky.", "Stay until one changes."] },
    ],
    med: [
      { title: "Slow block walk", why: "Movement moves the feeling with it.", steps: ["Shoes on, no destination.", "Walk one block, notice five sounds.", "Turn around when you feel steadier."] },
      { title: "Draw one steady thing", why: "Hands busy, mind quieter.", steps: ["Pick one steady thing near you.", "Draw it badly on purpose.", "Add one word underneath."] },
      { title: "Clear one surface", why: "A clear surface clears the head.", steps: ["Pick one small surface.", "Clear it completely.", "Stand back and look at it."] },
      { title: "Call one person", why: "Ten minutes of a real voice changes the hour.", steps: ["Pick someone easy to talk to.", "Call, don't text.", "Talk about anything but tonight."] },
      { title: "Cook one real thing", why: "Something warm you made beats anything poured.", steps: ["Pick one simple dish.", "Cook it slowly.", "Eat it sitting down."] },
    ],
    high: [
      { title: "Fast walk, big loop", why: "Burn the edge off, come back clear.", steps: ["Pick a 15-minute loop.", "Walk it faster than comfortable.", "Finish with three slow breaths."] },
      { title: "Stairs and sky", why: "Effort plus a view can help reset the moment.", steps: ["Find stairs or a hill.", "Climb until your legs talk.", "Stop at the top and look out."] },
      { title: "Build something small", why: "Making beats waiting.", steps: ["Find wood, cardboard or clay.", "Make one small thing.", "Leave it somewhere you'll see it."] },
      { title: "Ten-minute sweat", why: "The body settles the head.", steps: ["Set a ten-minute timer.", "Push hard: push-ups, run, bag work.", "Shower and stretch after."] },
      { title: "Sunrise plan", why: "Something to get up for changes tonight.", steps: ["Pick a spot for sunrise.", "Set the alarm now.", "Lay out clothes by the door."] },
    ],
  },
  "help me reset": {
    low: [
      { title: "Long exhale, ten times", why: "A slower breath out settles the body first.", steps: ["Sit down, feet flat.", "Breathe in four, out eight.", "Repeat ten times."] },
      { title: "Cool water reset", why: "Some people find a splash of cool water helps them feel calmer.", steps: ["Run the tap cool.", "Splash your face twice.", "Sit still for one minute."] },
      { title: "Name what's here", why: "Grounding pulls you out of the loop.", steps: ["Name three things you see.", "Two you hear.", "One you can touch."] },
      { title: "Three-line dump", why: "Words on paper weigh less than words in your head.", steps: ["Write what's heavy.", "Write what's good.", "Write what you need."] },
      { title: "Lights out, five minutes", why: "Dark and quiet is its own answer.", steps: ["Turn off the lights.", "Set a five-minute timer.", "Just sit until it rings."] },
    ],
    med: [
      { title: "Change the room", why: "A different space can change how the moment feels.", steps: ["Leave the room you're in.", "Go somewhere with different light.", "Stay ten minutes."] },
      { title: "Step outside and listen", why: "Outside air is a different set of cues.", steps: ["Stand outside five minutes.", "Name every sound you hear.", "Breathe once for each."] },
      { title: "Tidy one corner", why: "One ordered corner steadies the rest.", steps: ["Pick one corner.", "Tidy it slowly and well.", "Sit in it when done."] },
      { title: "Walk and talk it out", why: "Saying it out loud shrinks it.", steps: ["Walk and say the problem aloud.", "Keep going until it gets boring.", "Turn back with one next step."] },
      { title: "Shower and change", why: "A clean reset marks the end of the bad part.", steps: ["Shower warm, then cool.", "Put on different clothes.", "Start the hour again."] },
    ],
    high: [
      { title: "Hard ten, then still", why: "Body first, quiet second.", steps: ["Move hard for ten minutes.", "Then sit completely still.", "Stay for five more."] },
      { title: "Hill walk, one question", why: "Effort makes room for the real question.", steps: ["Walk uphill twenty minutes.", "Carry one question up.", "Say the answer out loud."] },
      { title: "Long loop, no audio", why: "No headphones, no scrolling — just you.", steps: ["Leave the headphones home.", "Walk a long familiar loop.", "Notice five new things."] },
      { title: "Watch the water", why: "Moving water settles a moving mind.", steps: ["Get to a river, lake or fountain.", "Watch it ten minutes.", "Throw one stone, name what it is."] },
      { title: "Bike it off", why: "Distance puts space between you and the feeling.", steps: ["Ride twenty minutes out.", "Stop and drink water.", "Ride back slower."] },
    ],
  },
  "give me something to do": {
    low: [
      { title: "Paint one small square", why: "Making something small still counts.", steps: ["Any paint, pen or crayon.", "Fill one small square with color.", "Give it a one-word title."] },
      { title: "One album, start to end", why: "A whole record is a whole hour handled.", steps: ["Pick an album you love.", "Play it front to back.", "Do nothing else while it runs."] },
      { title: "Seed on the sill", why: "Tending something small steadies you.", steps: ["Plant a seed, bean or cutting.", "Water it, set it in light.", "Check it tomorrow."] },
      { title: "Write ten good things", why: "Ten items is longer than you think.", steps: ["Write ten small good things.", "Circle the smallest one.", "Say why it matters."] },
      { title: "Sort a box to give", why: "Giving away lightens the room.", steps: ["Fill one bag to donate.", "Set it by the door.", "Drop it off this week."] },
    ],
    med: [
      { title: "Photo walk", why: "Looking for good photos helps you find them.", steps: ["Walk twenty minutes.", "Photograph ten details.", "Keep your favorite."] },
      { title: "Cook for a neighbor", why: "Hands, warmth, someone else's night.", steps: ["Make an extra portion of anything.", "Knock or leave it with a note.", "Head home without waiting."] },
      { title: "Fix one broken thing", why: "Repair is quietly satisfying.", steps: ["Find something small that's broken.", "Repair it properly.", "Put it back where it belongs."] },
      { title: "Learn one small skill", why: "Twenty minutes is enough to start something.", steps: ["Pick one skill: knot, chord, phrase.", "Watch one short video.", "Practice until it works once."] },
      { title: "Sing or play out loud", why: "Sound moves what silence can't.", steps: ["Pick a song that means something.", "Sing or play it fully.", "Sit quiet a minute after."] },
    ],
    high: [
      { title: "Sunrise trail", why: "Best hours happen before the world starts.", steps: ["Pick a trail tonight.", "Set the alarm for first light.", "Walk it slow and look up."] },
      { title: "Volunteer shift", why: "Useful beats restless.", steps: ["Find a shelter, kitchen or park group.", "Sign up for one shift.", "Tell one person you're going."] },
      { title: "Build a bird box", why: "Make something that outlasts the night.", steps: ["Gather wood, nails, a saw.", "Build a simple box.", "Hang it before dark tomorrow."] },
      { title: "Clean a public space", why: "Leave one place better than you found it.", steps: ["Take gloves and a bag.", "Clear one park corner or verge.", "Photograph before and after."] },
      { title: "Overnight under sky", why: "Big sky, small worries.", steps: ["Plan a camp or backyard night.", "Pack a bag now.", "Set the date within two weeks."] },
    ],
  },
};

/** Standby secular deck used when the AI is busy or empty. */
export function secularFallbackCards(opts: {
  intent: string;
  moment?: string | null;
  energy: string;
  style?: string | null;
  minutes: number;
}): SecularCard[] {
  const tier: "low" | "med" | "high" =
    opts.energy === "low" || opts.energy === "high" ? opts.energy : "med";
  const set = seeds[opts.intent]?.[tier] ?? seeds["encourage me"]![tier] ?? [];

  const lines = pickSecularCandidates({
    intent: opts.intent,
    moment: opts.moment ?? null,
    energy: opts.energy,
    style: opts.style ?? null,
    limit: set.length,
  });

  return set.map((s, n) => {
    const v = lines[n] ?? null;
    return {
      id: `sfb-${opts.intent}-${tier}-${n}`,
      title: s.title,
      why: s.why,
      firstStep: s.steps[0] ?? "",
      steps: s.steps,
      cat: "quiet" as const,
      minutes: opts.minutes,
      quote: v ? v.text : null,
      quoteSource: v ? v.source : null,
    };
  });
}
