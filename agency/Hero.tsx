"use client";
import Tick from "./Tick";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { heroAnswers, aiCredential } from "./content";
import { AgentShot, AnswerScreen } from "./HeroScreens";
import type { DeviceLayout } from "./HeroDevices";
import { BAND_VH, PLAY_VH, SLIDE_MS, TYPE_MS, bandState, ease, restLayout, scrollParts } from "./heroScroll";

// The 3D devices need WebGL, so they load in the browser only. Until they are ready the CSS ones show.
const HeroDevices = dynamic(() => import("./HeroDevices"), { ssr: false });

/*
 * The top of the agency page. The headline is a sentence the visitor finishes: "[answer] needs to work
 * better." It cycles through the answers, each with a screen as proof, and the pills under it are the
 * timer and the controls. The screens sit in a row that runs off both edges of the page, the current one
 * in the middle; the row slides when the answer changes.
 *
 * On scroll the hero stays put for a moment while the dark band climbs over it. The screen rides the
 * band's edge to the top and becomes the agent example, which then plays out as the visitor keeps scrolling:
 * the enquiry arrives, the agent works through its steps, and the reply is typed in a mail client. Then the
 * band becomes the AI section.
 *
 * The server renders the static version: first answer, no pinning. That is what a visitor without
 * JavaScript or with reduced motion gets. The pinned version ("live") is switched on after mounting.
 */

/** Wider than this, the answer's words move into the header as the band rises. */
const WIDE = 1180;
/** Narrower than this, the caption and button stack under the screen instead of sharing a row. */
const NARROW = 900;

/** How far a screen sits from the current one in the row, wrapping round: -2 to 2. */
const offset = (k: number, index: number) => {
  const d = (((k - index) % heroAnswers.length) + heroAnswers.length) % heroAnswers.length;
  return d > 2 ? d - heroAnswers.length : d;
};

export default function Hero() {
  const [index, setIndex] = useState(0);
  const [run, setRun] = useState(0);
  const [live, setLive] = useState(false);
  const [typed, setTyped] = useState<string>(heroAnswers[0].pick);
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const text = useRef<HTMLDivElement>(null);
  const tag = useRef<HTMLSpanElement>(null);
  const fly = useRef<HTMLSpanElement>(null);
  const [gl, setGl] = useState(false);
  const layout = useRef<DeviceLayout>({ fw: 0, fh: 0, fy: 0, spread: 0, side: 1, morph: false, play: 0, rx: 0, ry: 0 });
  const drawn = useCallback(() => setGl(true), []);
  const first = useRef(true);
  const text0 = useRef<string>(heroAnswers[0].pick);
  const answer = heroAnswers[index];

  useEffect(() => {
    const query = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setLive(!query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  // Retype the answer. The first one is already on the page, so it is left alone.
  useEffect(() => {
    const pick = heroAnswers[index].pick;
    const slot = document.getElementById("lead-slot");
    if (slot) slot.textContent = pick;
    if (first.current) { first.current = false; return; }
    if (!live) return;
    // Delete back to what the two answers share ("Our "), a letter at a time, then type the rest.
    let deleting = true;
    const timer = setInterval(() => {
      let next = text0.current;
      if (deleting && !pick.startsWith(next)) next = next.slice(0, -1);
      else { deleting = false; next = pick.slice(0, next.length + 1); }
      text0.current = next;
      setTyped(next);
      if (!deleting && next.length >= pick.length) clearInterval(timer);
    }, TYPE_MS);
    return () => clearInterval(timer);
  }, [index, live]);

  // Move on when the pill has drained, but only while the hero is at rest.
  useEffect(() => {
    if (!live) return;
    const timer = setInterval(() => { if (scrollY < 10) setIndex((current) => (current + 1) % heroAnswers.length); }, SLIDE_MS);
    return () => clearInterval(timer);
  }, [index, run, live]);

  // Lay the stage out and follow the scroll. Written straight to the elements: no render per frame.
  useEffect(() => {
    const sectionEl = section.current, stageEl = stage.current, textEl = text.current, tagEl = tag.current, flyEl = fly.current;
    if (!live || !sectionEl || !stageEl || !textEl || !tagEl || !flyEl) return;
    const slot = document.getElementById("lead-slot");
    let frame = 0;
    let away = false;

    const update = () => {
      frame = 0;
      const vw = stageEl.clientWidth, vh = stageEl.clientHeight;
      const wide = vw >= WIDE, phone = vw <= 600;
      const top = phone ? 16 : 24;
      const rest = restLayout({ vw, vh, textBottom: textEl.offsetHeight, phone: vw < NARROW });
      const aiEl = stageEl.querySelector<HTMLElement>(".lead-ai");
      const range = sectionEl.offsetHeight - vh;
      const stick = parseFloat(getComputedStyle(stageEl).top) || 0;
      const { p, play } = scrollParts(stick - sectionEl.getBoundingClientRect().top, range);
      const state = bandState(p, { bandTop0: rest.top + rest.height / 2, frameH: rest.height, top });
      // Once the device is at the top it grows to fill the screen, so the agent example on it can be read.
      const room = vh - top - 34 - (aiEl?.offsetHeight ?? 0) - 24;
      const big = Math.max(rest.width, Math.min(1100, vw - (phone ? 24 : 64), ((room - 26) * 16) / 9));
      const width = rest.width + (big - rest.width) * ease(Math.max(0, Math.min(1, (p - 0.6) / 0.4)));
      const height = (width * 9) / 16 + 26;
      const set = (name: string, value: string) => stageEl.style.setProperty(name, value);
      set("--fw", `${width}px`);
      set("--fh", `${height}px`);
      set("--fs", `${(width - height * 0.056) / 600}`); // the tablet screen's inner width over the example's drawn width
      set("--top", `${top}px`);
      set("--fy", `${state.frameY}px`);
      set("--bandtop", `${state.bandTop}px`);
      set("--fade", `${state.fade}`);
      set("--side", `${state.side}`);
      set("--ai", `${state.ai}`);
      set("--spread", `${(1 - state.side) * 1.5}`);
      Object.assign(layout.current, { fw: width, fh: height, fy: state.frameY, spread: (1 - state.side) * 1.5, side: state.side, morph: state.morph, play });
      stageEl.toggleAttribute("data-morph", state.morph);
      stageEl.toggleAttribute("data-away", state.side === 0);
      stageEl.toggleAttribute("data-gone", state.fade === 0);

      // The answer's words leave the headline and land beside the brand, where they stay.
      const handover = wide && slot !== null && slot.offsetParent !== null;
      const hand = handover ? state.hand : 0;
      tagEl.style.opacity = hand > 0 ? "0" : "";
      if (slot) slot.style.opacity = handover && hand >= 1 ? "1" : "0";
      if (handover && slot && hand > 0 && hand < 1) {
        const from = tagEl.getBoundingClientRect(), to = slot.getBoundingClientRect();
        const t = ease(hand);
        const size = parseFloat(getComputedStyle(tagEl).fontSize);
        flyEl.style.display = "block";
        flyEl.style.left = `${from.left + (to.left - from.left) * t}px`;
        flyEl.style.top = `${from.top + (to.top - from.top) * t}px`;
        flyEl.style.fontSize = `${size + (16 - size) * t}px`;
      } else flyEl.style.display = "";

      // Back at the top after a scroll: give the current answer its full time again.
      if (scrollY >= 10) away = true;
      else if (away) { away = false; setRun((current) => current + 1); }
    };

    const request = () => { if (!frame) frame = requestAnimationFrame(update); };
    // With a mouse, the screen in the middle leans toward the pointer.
    const tilt = (event: PointerEvent) => {
      const box = stageEl.getBoundingClientRect();
      layout.current.ry = ((event.clientX - box.left) / box.width - 0.5) * 16;
      layout.current.rx = ((event.clientY - box.top) / box.height - 0.5) * -9;
      stageEl.style.setProperty("--ry", `${layout.current.ry}`);
      stageEl.style.setProperty("--rx", `${layout.current.rx}`);
    };
    const level = () => { layout.current.rx = layout.current.ry = 0; stageEl.style.removeProperty("--ry"); stageEl.style.removeProperty("--rx"); };
    const mouse = matchMedia("(pointer: fine)").matches;
    if (mouse) { stageEl.addEventListener("pointermove", tilt); stageEl.addEventListener("pointerleave", level); }
    const observer = new ResizeObserver(request);
    observer.observe(stageEl);
    observer.observe(textEl);
    addEventListener("scroll", request, { passive: true });
    addEventListener("resize", request);
    update();
    return () => {
      observer.disconnect();
      removeEventListener("scroll", request);
      removeEventListener("resize", request);
      stageEl.removeEventListener("pointermove", tilt);
      stageEl.removeEventListener("pointerleave", level);
      level();
      if (frame) cancelAnimationFrame(frame);
      for (const name of ["--fw", "--fh", "--fs", "--top", "--fy", "--bandtop", "--fade", "--side", "--ai", "--spread"]) stageEl.style.removeProperty(name);
      for (const name of ["data-morph", "data-away", "data-gone"]) stageEl.removeAttribute(name);
      tagEl.style.opacity = "";
      flyEl.style.display = "";
      if (slot) slot.style.opacity = "0";
    };
  }, [live]);

  const choose = (next: number) => { setIndex(next); setRun((current) => current + 1); };
  const shown = live ? typed : answer.pick;

  return (
    <section className="lead" aria-labelledby="hero-title" data-live={live ? "" : undefined} ref={section} style={{ "--slide": `${SLIDE_MS}ms`, "--scroll": `${BAND_VH + PLAY_VH}vh` } as React.CSSProperties}>
      <div className="lead-stage" ref={stage} data-gl={live && gl ? "" : undefined}>
        <div className="lead-band" aria-hidden="true" />
        <div className="lead-text" ref={text}>
          <h1 id="hero-title">
            <span className="lead-tag" aria-hidden="true" ref={tag}>{shown}</span><span className="sr-only">{answer.pick}</span><br />needs to work better.
          </h1>
          <div className="lead-pills" role="group" aria-label="What needs to work better">
            {heroAnswers.map((item, k) => (
              <button type="button" key={item.id} aria-label={item.pick} aria-pressed={k === index} data-s={k < index ? "done" : k === index ? "on" : "todo"} onClick={() => choose(k)}>
                <span><i key={k === index ? run : -1} /></span>
              </button>
            ))}
          </div>
          <a className="button lead-cta" href="#contact">{answer.cta} <span aria-hidden="true">↗</span></a>
          <p className="lead-cap"><strong>{answer.name}</strong><span>{answer.detail}</span></p>
        </div>
        <div className="lead-lower">
            <div className="lead-frame">
              {heroAnswers.map((item, k) => {
                const o = offset(k, index);
                // A neighbour is a picture you can click to bring it to the middle; the pills are the real controls.
                return <div className="lead-screen" key={item.id} style={{ "--o": o } as React.CSSProperties} data-o={Math.abs(o)} data-on={o === 0 ? "" : undefined} aria-hidden={o === 0 ? undefined : true} onClick={o === 0 ? undefined : () => choose(k)}><AnswerScreen id={item.id} /></div>;
              })}
              <div className="lead-screen lead-screen-agent" aria-hidden="true"><AgentShot /></div>
            </div>
        </div>
        {live && <HeroDevices index={index} layout={layout} onReady={drawn} />}
        <div className="lead-ai" aria-hidden="true"><p>Give the busywork<br />a new job description.</p><span className="lead-ai-cert"><span className="credential-icon"><Tick /></span><span><strong>{aiCredential}</strong><small>Held by the person who leads our AI work.</small></span></span></div>
      </div>
      <span className="lead-fly" aria-hidden="true" ref={fly}>{answer.pick}</span>
    </section>
  );
}
