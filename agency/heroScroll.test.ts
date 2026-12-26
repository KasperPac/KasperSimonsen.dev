import { describe, expect, it } from "vitest";
import { BAND_VH, CUT, PLAY_FROM, PLAY_VH, bandState, playState, restLayout, scrollParts } from "./heroScroll";

describe("restLayout", () => {
  it("cuts the device off at the bottom of the screen, showing the same share of it", () => {
    for (const [vw, vh] of [[1280, 712], [1440, 812], [1920, 992]]) {
      const { height, top } = restLayout({ vw, vh, textBottom: 400, phone: false });
      expect((vh - top) / height).toBeCloseTo(CUT);
    }
  });

  it("starts under the text with a gap", () => {
    expect(restLayout({ vw: 1280, vh: 712, textBottom: 400, phone: false }).top).toBe(444);
  });

  it("moves down, not up, when it cannot grow far enough to be cut", () => {
    const { width, height, top } = restLayout({ vw: 1280, vh: 860, textBottom: 400, phone: false });
    expect(width).toBeCloseTo(1280 * 0.62);
    expect(top).toBeGreaterThan(444);
    expect((860 - top) / height).toBeCloseTo(CUT);
  });

  it("shows the device whole on a narrow screen, where a cut would leave a hole under the text", () => {
    const { width, height, top } = restLayout({ vw: 390, vh: 728, textBottom: 340, phone: true });
    expect(width).toBeCloseTo(312);
    expect(top).toBeLessThanOrEqual(340 + 28 + 60);
    expect(top + height).toBeLessThan(728);
  });

  it("never goes below 220px wide", () => {
    expect(restLayout({ vw: 1280, vh: 472, textBottom: 420, phone: false }).width).toBe(220);
  });
});

describe("bandState", () => {
  const options = { bandTop0: 500, frameH: 360, top: 104 };

  it("starts at rest", () => {
    expect(bandState(0, options)).toEqual({ bandTop: 500, frameY: 320, fade: 1, side: 1, ai: 0, hand: 0, morph: false });
  });

  it("ends with the band over the hero and the frame at the top as the agent example", () => {
    expect(bandState(1, options)).toEqual({ bandTop: 0, frameY: 104, fade: 0, side: 0, ai: 1, hand: 1, morph: true });
  });

  it("keeps the frame on the band's edge until it reaches the top, then holds it there", () => {
    for (let p = 0; p <= 1; p += 0.05) {
      const { bandTop, frameY } = bandState(p, options);
      expect(frameY).toBeGreaterThanOrEqual(104);
      expect(frameY).toBe(Math.max(104, bandTop - 180));
    }
  });

  it("clamps progress outside 0 to 1", () => {
    expect(bandState(-1, options)).toEqual(bandState(0, options));
    expect(bandState(2, options)).toEqual(bandState(1, options));
  });
});

describe("scrollParts", () => {
  const range = 3900;
  const band = (range * BAND_VH) / (BAND_VH + PLAY_VH);

  it("finishes the band before the example is far along, and the example at the end of the scroll", () => {
    expect(scrollParts(0, range)).toEqual({ p: 0, play: 0 });
    expect(scrollParts(band, range).p).toBeCloseTo(1);
    expect(scrollParts(band * PLAY_FROM, range).play).toBe(0);
    expect(scrollParts(band, range).play).toBeLessThan(0.15);
    expect(scrollParts(range, range).play).toBe(1);
  });

  it("copes with no room to scroll", () => {
    expect(scrollParts(0, 0)).toEqual({ p: 0, play: 0 });
  });
});

describe("playState", () => {
  it("starts with nothing on screen", () => {
    expect(playState(0, 5)).toEqual({ enquiry: 0, agent: 0, steps: ["wait", "wait", "wait", "wait", "wait"], mail: 0, typed: 0, ready: false, cursor: 0, pressed: false, sent: false });
  });

  it("ends with every step done, the reply typed, approved and sent", () => {
    expect(playState(1, 5)).toEqual({ enquiry: 1, agent: 1, steps: ["done", "done", "done", "done", "done"], mail: 1, typed: 1, ready: true, cursor: 1, pressed: false, sent: true });
  });

  it("works through the steps one at a time, in order, each busy before it is done", () => {
    const seen = new Set<string>();
    for (let s = 0; s <= 1; s += 0.002) {
      const { steps, agent, mail } = playState(s, 5);
      const busy = steps.filter((step) => step === "busy").length;
      expect(busy).toBeLessThanOrEqual(1);
      expect(steps.join().replace(/done,/g, "").replace(/(,wait)+$/, "")).toMatch(/^(done|busy|wait)$/);
      if (busy) { expect(agent).toBe(1); expect(mail).toBe(0); seen.add(String(steps.indexOf("busy"))); }
    }
    expect([...seen]).toEqual(["0", "1", "2", "3", "4"]);
  });

  it("types the reply only once the mail client is fully in", () => {
    for (let s = 0; s <= 1; s += 0.01) { const { mail, typed } = playState(s, 5); if (typed > 0) expect(mail).toBe(1); }
  });

  it("gives time to read the reply: the pointer only moves once it is typed, then presses, then it is sent", () => {
    const order: string[] = [];
    for (let s = 0; s <= 1.0001; s += 0.005) {
      const { typed, ready, cursor, pressed, sent } = playState(s, 5);
      if (cursor > 0) { expect(typed).toBe(1); expect(ready).toBe(true); }
      if (pressed) { expect(cursor).toBe(1); expect(sent).toBe(false); }
      if (sent) expect(cursor).toBe(1);
      const stage = sent ? "sent" : pressed ? "pressed" : cursor > 0 ? "moving" : ready ? "ready" : "";
      if (stage && order[order.length - 1] !== stage) order.push(stage);
    }
    expect(order).toEqual(["ready", "moving", "pressed", "sent"]);
  });
});
