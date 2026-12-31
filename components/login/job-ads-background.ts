// Draws what moves behind the login card: tiny job ads that drift by, and the
// jobs from the login game, which glide into a stack next to the card.

const AD_WIDTH = 72;
// One ad for this many square pixels, so a big screen gets more ads.
const SPACE_PER_AD = 24_000;
const MOST_ADS = 160; // keeps huge screens calm and fast
const PASSING_SHARE = 0.35;
const STACK_WIDTH = 210; // enough for the longest job title
const TITLE_WIDTH = 140; // the same on a phone, where the text is smaller
const TITLE_PADDING = 14; // the empty space around a title on a phone
const STACK_SIZE = 6; // three kept jobs and three matching ones
const SHINE_SECONDS = 1;
const SHINE_REACH = 28; // how far the light spreads to each side, in pixels
const SHINE_STRENGTH = 0.6;
const MOUSE_REACH = 120;
const MOUSE_PUSH = 30;

type Point = { x: number; y: number };

type Ad = {
  x: number;
  speed: number; // pixels per second
  /** Most ads end behind the card. The others pass above or below it. */
  isPassing: boolean;
  startHeight: number; // 0 is the top, 1 is the bottom
  endHeight: number;
  /** How far the mouse has pushed the ad. */
  push: Point;
  lineWidths: number[];
};

type Box = { left: number; top: number; right: number; bottom: number };

type StackedJob = { title: string; place: string };

/** A job that glides to its place in the stack, or away when it was rejected. */
type MovingJob = {
  job: StackedJob;
  isKept: boolean;
  from: Point; // the left end of its first line
  place: number; // 0 is the first job in the stack
  age: number; // seconds since it started to move
  duration: number;
  /** Set if it starts as a drifting ad and turns into a title on the way. */
  lineWidths?: number[];
};

export type JobAds = NonNullable<ReturnType<typeof startJobAds>>;

const random = (min: number, max: number) => min + Math.random() * (max - min);
const clamp = (value: number) => Math.min(1, Math.max(0, value));
const mix = (from: number, to: number, part: number) =>
  from + (to - from) * part;
/** Starts and ends slowly. */
const ease = (part: number) => part * part * (3 - 2 * part);

/** How far a point is from a box. It is 0 inside the box. */
function getDistance({ x, y }: Point, box: Box) {
  return Math.hypot(
    Math.max(box.left - x, 0, x - box.right),
    Math.max(box.top - y, 0, y - box.bottom),
  );
}

/** Starts the animation. Returns the ways to control it, or null if the browser can't draw. */
export function startJobAds(canvas: HTMLCanvasElement, card: HTMLElement) {
  const context = canvas.getContext("2d");
  if (!context) return null;
  const pen = context;

  const styles = getComputedStyle(document.documentElement);
  const grey = styles.getPropertyValue("--color-scrollbar");
  const amber = styles.getPropertyValue("--color-accent");
  const light = styles.getPropertyValue("--color-foreground").trim();
  const muted = styles.getPropertyValue("--color-muted");
  const font = getComputedStyle(document.body).fontFamily;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  let layout = measure();
  let ads: Ad[] = [];
  let movingJobs: MovingJob[] = [];
  /** For each place in the stack, from 0 (empty) to 1 (taken). Changes slowly, so ads fade calmly. */
  let titleParts: number[] = Array(STACK_SIZE).fill(0);
  /** The last ad that shone. It shines while its age is below SHINE_SECONDS. */
  let shine: { ad: Ad; age: number } | null = null;
  let secondsToShine = random(2, 4);
  let mouse: Point | null = null;
  let frame = 0;
  let lastTime = 0;

  function measure() {
    const area = canvas.getBoundingClientRect();
    const box = card.getBoundingClientRect();
    const left = box.left - area.left;
    const top = box.top - area.top;
    const right = left + box.width;
    const bottom = top + box.height;
    const isStackBeside = area.width - right > STACK_WIDTH;
    const stackStep = isStackBeside ? 46 : 34; // from one row to the next
    // Beside the card, the stack grows upwards, and its place is always kept free.
    const stackBeside = {
      left: right + 30,
      right: right + STACK_WIDTH,
      top: Math.min(top, bottom - 28 - (STACK_SIZE - 1) * stackStep) - 20,
      bottom: bottom + 10,
    };
    // Passing ads stay out of the part between these two.
    const clearTop =
      (isStackBeside ? Math.min(top, stackBeside.top) : top) - 30;
    const clearBottom = (isStackBeside ? stackBeside.bottom : bottom) + 30;
    const spaceAbove = Math.max(0, clearTop);
    const spaceBelow = Math.max(0, area.height - clearBottom);

    return {
      width: area.width,
      height: area.height,
      card: { left, top, right, bottom, centerX: (left + right) / 2 },
      isStackBeside,
      stackStep,
      stackBeside,
      clearTop,
      clearBottom,
      // The side with more space gets more of the passing ads.
      aboveShare: spaceAbove / (spaceAbove + spaceBelow || 1),
    };
  }

  function makeAd(x: number, isPassing = Math.random() < PASSING_SHARE): Ad {
    return {
      x,
      isPassing,
      speed: random(16, 28),
      startHeight: random(0.03, 0.97),
      endHeight: random(0.15, 0.85),
      push: { x: 0, y: 0 },
      lineWidths: [random(0.55, 0.85), random(0.8, 1), random(0.4, 0.75)],
    };
  }

  /** Tries a few random ads and keeps the one with the most space around it. */
  function makeSpacedAd(makeOne: () => Ad) {
    const taken = ads.map(getPosition);
    const tries = Array.from({ length: 8 }, () => {
      const ad = makeOne();
      const { x, y } = getPosition(ad);
      const space = Math.min(
        ...taken.map((other) => Math.hypot(other.x - x, (other.y - y) * 2)),
      );
      return { ad, space };
    });

    return tries.reduce((a, b) => (b.space > a.space ? b : a)).ad;
  }

  function makeNewAd() {
    return makeSpacedAd(() => makeAd(-AD_WIDTH));
  }

  function fillScreen() {
    const count = Math.min(
      MOST_ADS,
      Math.round((layout.width * layout.height) / SPACE_PER_AD),
    );
    ads = [];

    for (let index = 0; index < count; index++) {
      // Passing ads stay on the screen longer, so they are about half of it.
      const isPassing = index % 2 === 0;
      const end = isPassing ? layout.width : layout.card.centerX;
      ads.push(makeSpacedAd(() => makeAd(random(0, end), isPassing)));
    }
  }

  function getPosition(ad: Ad): Point {
    const { width, height, card, clearTop, clearBottom, aboveShare } = layout;
    let y;

    if (ad.isPassing) {
      const isAbove = ad.startHeight < aboveShare;
      const part = isAbove
        ? ad.startHeight / aboveShare
        : (ad.startHeight - aboveShare) / (1 - aboveShare);
      y = isAbove
        ? mix(0, clearTop, part)
        : mix(clearBottom, Math.max(clearBottom, height), part);
    } else {
      const end = mix(card.top, card.bottom, ad.endHeight);
      y = mix(ad.startHeight * height, end, ease(clamp(ad.x / card.centerX)));
    }

    // Kept inside the canvas's width, so a pushed ad doesn't jump at the edge.
    return {
      x: Math.min(ad.x, width + AD_WIDTH) + ad.push.x,
      y: y + ad.push.y,
    };
  }

  /** Ads get fainter as they come close to the card or the stack. */
  function getOpacity(position: Point) {
    const { card, isStackBeside, stackBeside } = layout;
    const cardPart = clamp((getDistance(position, card) + 10) / 90);

    if (isStackBeside) {
      const distance = getDistance(position, stackBeside);
      return cardPart * clamp((distance - 30) / 60);
    }

    // On a phone there is little space, so ads only fade right at a title.
    return titleParts.reduce((opacity, titlePart, index) => {
      const { x, y } = getStackPlace(index);
      const title = {
        left: x - AD_WIDTH / 2 - TITLE_PADDING,
        right: x + TITLE_WIDTH + AD_WIDTH / 2 + TITLE_PADDING,
        top: y - 22 - TITLE_PADDING,
        bottom: y + 28 + TITLE_PADDING,
      };
      const distance = getDistance(position, title);
      return opacity * mix(1, clamp(distance / 20), titlePart);
    }, cardPart);
  }

  function getStackPlace(index: number): Point {
    const { card, isStackBeside, stackStep } = layout;

    return isStackBeside
      ? { x: card.right + 36, y: card.bottom - 28 - index * stackStep }
      : {
          x: card.left + 4 + (index % 2) * ((card.right - card.left) / 2),
          y: card.bottom + 34 + Math.floor(index / 2) * stackStep,
        };
  }

  function drawAd(
    { x, y }: Point,
    widths: number[],
    color: string | CanvasGradient,
    opacity: number,
  ) {
    pen.globalAlpha = opacity;
    pen.fillStyle = color;
    pen.beginPath();
    widths.forEach((width, index) => {
      // The first line is thicker, like a job title.
      const height = index === 0 ? 4 : 2.5;
      const top = y - 10 + index * 8;
      pen.roundRect(x - AD_WIDTH / 2, top, width * AD_WIDTH, height, 2);
    });
    pen.fill();
  }

  function drawJob(
    { x, y }: Point,
    job: StackedJob,
    color: string,
    opacity: number,
  ) {
    const { isStackBeside } = layout;
    pen.globalAlpha = opacity;
    pen.fillStyle = color;
    pen.font = `600 ${isStackBeside ? 15 : 13}px ${font}`;
    pen.fillText(job.title, x, y);
    pen.fillStyle = muted;
    pen.font = `400 13px ${font}`;
    pen.fillText(job.place, x, y + (isStackBeside ? 17 : 15));
  }

  function drawMovingJob(moving: MovingJob) {
    const { job, isKept, from, place, age, duration, lineWidths } = moving;
    const part = ease(clamp(age / duration));

    if (!isKept) {
      // Slides out to the left and fades.
      const position = { x: mix(from.x, -260, part), y: from.y + 80 * part };
      drawJob(position, job, muted, 0.6 * (1 - part));
      return;
    }

    const end = getStackPlace(place);
    const position = {
      x: mix(from.x, end.x, part),
      // Rises a little on the way, so the path is curved.
      y: mix(from.y, end.y, part) - 60 * Math.sin(Math.PI * part),
    };

    if (!lineWidths) {
      drawJob(position, job, amber, 1);
      return;
    }

    // The lines of the ad turn into the job's title.
    const textPart = clamp((part - 0.45) / 0.4);
    const middle = { x: position.x + AD_WIDTH / 2, y: position.y };
    drawAd(middle, lineWidths, amber, 0.9 * (1 - textPart));
    drawJob(position, job, amber, textPart);
  }

  /** Draws a soft light on top of the ad's lines, moving from left to right. */
  function drawShine() {
    if (!shine || shine.age >= SHINE_SECONDS) return;

    const position = getPosition(shine.ad);
    const reach = AD_WIDTH / 2 + SHINE_REACH;
    const x = position.x + mix(-reach, reach, shine.age / SHINE_SECONDS);
    const gradient = pen.createLinearGradient(
      x - SHINE_REACH,
      0,
      x + SHINE_REACH,
      0,
    );
    // "00" makes the colour see-through, so the light has soft edges.
    gradient.addColorStop(0, `${light}00`);
    gradient.addColorStop(0.5, light);
    gradient.addColorStop(1, `${light}00`);
    drawAd(
      position,
      shine.ad.lineWidths,
      gradient,
      SHINE_STRENGTH * getOpacity(position),
    );
  }

  function draw() {
    pen.clearRect(0, 0, layout.width, layout.height);

    for (const ad of ads) {
      const position = getPosition(ad);
      drawAd(position, ad.lineWidths, grey, 0.75 * getOpacity(position));
    }

    drawShine();
    movingJobs.forEach(drawMovingJob);
  }

  function moveAds(seconds: number) {
    const softness = 1 - Math.exp(-3 * seconds);

    ads = ads.map((ad) => {
      const position = getPosition(ad);
      const target = { x: 0, y: 0 };

      if (mouse) {
        // Measured from where the ad would be without the push.
        const x = position.x - ad.push.x - mouse.x;
        const y = position.y - ad.push.y - mouse.y;
        const distance = Math.hypot(x, y) || 1;
        const force = MOUSE_PUSH * ease(clamp(1 - distance / MOUSE_REACH));
        target.x = (x / distance) * force;
        target.y = (y / distance) * force;
      }

      ad.x += ad.speed * seconds;
      ad.push.x = mix(ad.push.x, target.x, softness);
      ad.push.y = mix(ad.push.y, target.y, softness);

      const end = ad.isPassing ? layout.width + AD_WIDTH : layout.card.centerX;
      return ad.x > end ? makeNewAd() : ad;
    });
  }

  /** Lets one ad shine now and then, but not while matching ads fly to the stack. */
  function moveShine(seconds: number) {
    const isMatchFlying = movingJobs.some(
      ({ lineWidths, age, duration }) => lineWidths && age < duration,
    );

    if (isMatchFlying) {
      if (shine) shine.age = SHINE_SECONDS; // the light goes out
      secondsToShine = random(2, 4);
      return;
    }

    if (shine) shine.age += seconds;
    secondsToShine -= seconds;
    if (secondsToShine > 0) return;

    const choices = ads.filter((ad) => {
      const position = getPosition(ad);
      return (
        ad !== shine?.ad &&
        position.x > AD_WIDTH / 2 &&
        position.x < layout.width - AD_WIDTH / 2 &&
        position.y > 10 &&
        position.y < layout.height - 10 &&
        getOpacity(position) > 0.99
      );
    });
    if (choices.length === 0) return; // tries again on the next frame

    shine = { ad: choices[Math.floor(Math.random() * choices.length)], age: 0 };
    secondsToShine = random(2, 4);
  }

  function moveJobs(seconds: number) {
    movingJobs.forEach((moving) => (moving.age += seconds));
    // Rejected jobs are gone after they fade.
    movingJobs = movingJobs.filter(
      ({ isKept, age, duration }) => isKept || age < duration,
    );

    const keptCount = movingJobs.filter(({ isKept }) => isKept).length;
    const softness = 1 - Math.exp(-3 * seconds);
    titleParts = titleParts.map((part, index) =>
      mix(part, index < keptCount ? 1 : 0, softness),
    );
  }

  /** Puts every job where it would end up. For "reduce motion". */
  function finishMoving() {
    moveJobs(Infinity);
    draw();
  }

  function addMovingJob(moving: Omit<MovingJob, "place" | "age">) {
    const place = movingJobs.filter(({ isKept }) => isKept).length;
    movingJobs.push({ ...moving, place, age: 0 });
    if (reducedMotion.matches) finishMoving();
  }

  /** Moves a graded job from the card to the stack, or away if it was rejected. */
  function moveGradedJob(job: StackedJob, isKept: boolean) {
    const { card, isStackBeside } = layout;
    const y = card.top + 150;

    if (!isKept) {
      const from = { x: card.left - 150, y };
      addMovingJob({ job, isKept, from, duration: 1.8 });
      return;
    }

    const from = isStackBeside
      ? { x: card.right - 120, y }
      : { x: card.left + 60, y: card.bottom - 40 };
    addMovingJob({ job, isKept, from, duration: 1.4 });
  }

  /** Turns one of the drifting ads into a matching job in the stack. */
  function addMatch(job: StackedJob) {
    const choices = ads.filter((ad) => {
      const position = getPosition(ad);
      return (
        position.x > AD_WIDTH / 2 &&
        position.x < layout.width - AD_WIDTH / 2 &&
        getOpacity(position) > 0.7
      );
    });
    const picked =
      choices[Math.floor(Math.random() * choices.length)] ?? makeAd(0);
    const { x, y } = getPosition(picked);

    ads = ads.map((ad) => (ad === picked ? makeNewAd() : ad));
    addMovingJob({
      job,
      isKept: true,
      from: { x: x - AD_WIDTH / 2, y },
      duration: 2.2,
      lineWidths: picked.lineWidths,
    });
  }

  function clearJobs() {
    movingJobs = [];
    if (reducedMotion.matches) finishMoving();
  }

  function showFrame(time: number) {
    // At most 0.05 s, so nothing jumps after a slow moment.
    const seconds = Math.min((time - lastTime) / 1000, 0.05);
    lastTime = time;
    moveAds(seconds);
    moveJobs(seconds);
    moveShine(seconds);
    draw();
    frame = requestAnimationFrame(showFrame);
  }

  /** Runs, pauses, or shows a still picture, whichever fits right now. */
  function update() {
    cancelAnimationFrame(frame);

    if (reducedMotion.matches) {
      shine = null;
      finishMoving();
    } else if (!document.hidden) {
      lastTime = performance.now();
      frame = requestAnimationFrame(showFrame);
    }
  }

  function resize() {
    const oldWidth = layout.width;
    layout = measure();
    const sharpness = window.devicePixelRatio || 1;
    canvas.width = Math.round(layout.width * sharpness);
    canvas.height = Math.round(layout.height * sharpness);
    pen.setTransform(sharpness, 0, 0, sharpness, 0, 0);

    if (ads.length === 0 || layout.width !== oldWidth) fillScreen();
    draw(); // a new size empties the canvas
  }

  function followMouse(event: PointerEvent) {
    if (event.pointerType !== "mouse") return;
    const area = canvas.getBoundingClientRect();
    mouse = { x: event.clientX - area.left, y: event.clientY - area.top };
  }

  function forgetMouse() {
    mouse = null;
  }

  // Also runs once at the start.
  const sizes = new ResizeObserver(resize);
  sizes.observe(canvas);
  sizes.observe(card);
  window.addEventListener("pointermove", followMouse);
  document.documentElement.addEventListener("pointerleave", forgetMouse);
  document.addEventListener("visibilitychange", update);
  reducedMotion.addEventListener("change", update);
  resize();
  update();
  document.fonts.ready.then(draw); // the titles need the page's font

  function stop() {
    cancelAnimationFrame(frame);
    sizes.disconnect();
    window.removeEventListener("pointermove", followMouse);
    document.documentElement.removeEventListener("pointerleave", forgetMouse);
    document.removeEventListener("visibilitychange", update);
    reducedMotion.removeEventListener("change", update);
  }

  return { moveGradedJob, addMatch, clearJobs, stop };
}
