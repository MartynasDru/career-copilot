/** What the login page says after a failed login, or null if nothing went wrong. */
export function getLoginError(error: string | string[] | undefined) {
  if (!error) return null;

  // NextAuth's code for a login that canLogIn refused.
  if (error === "AccessDenied") {
    return "No access. This Google account can't use Career Copilot.";
  }

  return "Couldn't log you in. Please try again.";
}

type GameJob = { title: string; place: string; kind: string };

/** The made-up jobs the visitor grades on the login page, in this order. */
export const gameJobs = [
  {
    title: "Chocolate Taster",
    place: "From home",
    kind: "food",
    skills: "Skills: eating, strong opinions",
  },
  {
    title: "Penguin Counter",
    place: "Outdoors",
    kind: "animals",
    skills: "Skills: counting, warm socks",
  },
  {
    title: "Cat Nap Supervisor",
    place: "From home",
    kind: "animals",
    skills: "Skills: silence, a soft lap",
  },
];

// The jobs the game can find afterwards: three for every ending.
const jobsToFind: GameJob[] = [
  { title: "Pizza Critic", place: "From home", kind: "food" },
  { title: "Ice Cream Namer", place: "From home", kind: "food" },
  { title: "Cheese Reviewer", place: "From home", kind: "food" },
  { title: "Goldfish Therapist", place: "From home", kind: "animals" },
  { title: "Parrot Language Coach", place: "From home", kind: "animals" },
  { title: "Puppy Name Consultant", place: "From home", kind: "animals" },
  { title: "Llama Tour Guide", place: "Outdoors", kind: "animals" },
  { title: "Whale Listener", place: "Outdoors", kind: "animals" },
  { title: "Duck Traffic Officer", place: "Outdoors", kind: "animals" },
];

/**
 * Finds what all the kept jobs have in common, e.g. animals and "From home".
 * A part that differs is null. Without any kept jobs, the whole result is null.
 */
export function findTaste(kept: GameJob[]) {
  if (kept.length === 0) return null;

  const [first] = kept;
  const isSame = (key: "kind" | "place") =>
    kept.every((job) => job[key] === first[key]);

  return {
    kind: isSame("kind") ? first.kind : null,
    place: isSame("place") ? first.place : null,
  };
}

/**
 * What the game says after the last job, and the matching jobs it finds. The
 * reaction shows while the matching jobs fly in, then the conclusion replaces it.
 */
export function getEnding(kept: GameJob[]) {
  const taste = findTaste(kept);
  const heading = "Now imagine this with jobs that actually exist.";

  if (!taste) {
    return {
      reaction: { heading: "Picky? Good. So is the penguin.", text: null },
      conclusion: {
        heading,
        text: "That’s Career Copilot. It says no to the bad ones, so you don’t have to.",
      },
      matches: [],
    };
  }

  const { kind, place } = taste;
  const text = "Looking for more like that…";
  const conclusion = {
    heading,
    text: "That’s Career Copilot. Three clicks and it already gets you.",
  };

  if (!kind && !place) {
    return {
      reaction: { heading: "You’re open to a lot.", text },
      conclusion,
      // One of each: food, animals from home, and animals outdoors.
      matches: [jobsToFind[0], jobsToFind[4], jobsToFind[7]],
    };
  }

  const liked = ["working", kind && `with ${kind}`, place?.toLowerCase()]
    .filter(Boolean)
    .join(" ");
  const fitting = jobsToFind.filter(
    (job) => (!kind || job.kind === kind) && (!place || job.place === place),
  );
  // With only one thing in common, this order mixes the jobs, so they aren't
  // all of one kind or from one place.
  const matches =
    kind && place ? fitting : [fitting[0], fitting[3], fitting[1]];

  return {
    reaction: { heading: `Got it. You like ${liked}.`, text },
    conclusion,
    matches,
  };
}
