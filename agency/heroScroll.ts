/** Layout and scroll maths for the agency hero. Pure, so they can be tested without a browser. */

/** How long each answer stays before the next one starts. The pills drain over the same time. Once an answer has typed, nearly 3 seconds are left to read it. */
export const SLIDE_MS = 3200;
/** One letter of the answer, deleted or typed. */
export const TYPE_MS = 20;

const BAR = 26;
const clamp = (value: number) => Math.max(0, Math.min(1, value));
/** Slow at both ends. */
export const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** How much of the device shows above the bottom of the screen when it is cut off. */
export const CUT = 0.72;

/**
 * Where the device sits at rest, and how big it is. Like the reference Kasper chose, it is cut off by the
 * bottom of the screen on purpose: sized so that CUT of it shows, never a sliver more or less. When it
 * cannot grow that far (a tall or narrow screen), it moves down to keep the same cut; when that would
 * leave too big a hole under the text, it is shown whole instead, with space under it.
 */
export function restLayout({ vw, vh, textBottom, phone }: { vw: number; vh: number; textBottom: number; phone: boolean }): { width: number; height: number; top: number } {
  const widest = Math.min(1100, vw * (phone ? 0.8 : 0.62));
  const heightOf = (width: number) => (width * 9) / 16 + BAR;
  let top = textBottom + (phone ? 28 : 44);
  let width = Math.max(220, (((vh - top) / CUT - BAR) * 16) / 9);
  if (width <= widest) return { width, height: heightOf(width), top };
  width = widest;
  const height = heightOf(width);
  const push = vh - CUT * height - top;
  if (push <= 120) top += push;
  else top += Math.min(60, Math.max(0, (vh - top - height) / 2));
  return { width, height, top };
}

/**
 * Where everything is at scroll progress p (0 at rest, 1 at the end of the pinned stretch). The dark band
 * climbs over the hero; the frame rides its edge until it reaches `top`, then turns into the agent example.
 */
export function bandState(p: number, { bandTop0, frameH, top }: { bandTop0: number; frameH: number; top: number }) {
  const t = clamp(p);
  const bandTop = bandTop0 * (1 - ease(clamp(t / 0.8)));
  return {
    bandTop,
    frameY: Math.max(top, bandTop - frameH / 2),
    /** The headline and pills. */
    fade: 1 - clamp((t - 0.04) / 0.3),
    /** The caption and button beside the frame. */
    side: 1 - clamp(t / 0.2),
    /** The AI section's heading, under the frame. */
    ai: clamp((t - 0.55) / 0.3),
    /** The answer's words on their way into the header. */
    hand: clamp((t - 0.04) / 0.4),
    morph: t > 0.4,
  };
}

/** How far the page scrolls while the band rises, and then while the agent example plays, in viewport heights. Hero.tsx passes their sum to the stylesheet. */
export const BAND_VH = 100;
export const PLAY_VH = 240;
/** The agent example starts once the device has turned over, a little before the band has finished rising. */
export const PLAY_FROM = 0.7;

/** Progress through the band (as bandState takes it) and through the agent example, from how far the hero has scrolled. */
export function scrollParts(scrolled: number, range: number) {
  const band = (range * BAND_VH) / (BAND_VH + PLAY_VH);
  const from = band * PLAY_FROM;
  return { p: band > 0 ? scrolled / band : 0, play: range > from ? clamp((scrolled - from) / (range - from)) : 0 };
}

export type StepState = "wait" | "busy" | "done";

/**
 * The agent example at progress s (0 to 1): the enquiry arrives, the agent starts up and works through its
 * steps one at a time (each one busy, then done), the mail client takes over and the reply is typed. Then
 * there is time to read it while a pointer travels down to the approve button, presses it, and the reply
 * shows as sent. The press is the visitor's cue that the example is over.
 */
export function playState(s: number, steps: number) {
  const t = clamp(s);
  const span = (from: number, to: number) => clamp((t - from) / (to - from));
  const each = 0.38 / steps;
  return {
    enquiry: ease(span(0, 0.07)),
    agent: span(0.09, 0.14),
    steps: Array.from({ length: steps }, (_, i): StepState => { const u = span(0.16 + i * each, 0.16 + (i + 1) * each); return u <= 0 ? "wait" : u < 0.7 ? "busy" : "done"; }),
    mail: span(0.57, 0.63),
    typed: span(0.64, 0.8),
    /** The reply is finished and waiting for approval. */
    ready: t >= 0.8,
    /** The pointer's way from the text to the approve button. */
    cursor: ease(span(0.82, 0.93)),
    pressed: t >= 0.93 && t < 0.955,
    sent: t >= 0.955,
  };
}
