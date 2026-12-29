"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ServiceScreen } from "./HeroScreens";
import { services } from "./content";

/*
 * Services as a bold menu down the left, with the chosen service's detail on the right. On a phone the
 * detail opens under the name instead. Without JavaScript every service is open, one under the other.
 */
export default function Services() {
  const [live, setLive] = useState(false);
  const [active, setActive] = useState(0);
  // Which way the choice moved (1 down the list, -1 up), so the detail follows it in from that side.
  const [dir, setDir] = useState(1);
  const [mark, setMark] = useState<{ top: number; height: number } | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const names = useRef<(HTMLButtonElement | null)[]>([]);
  const intent = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => setLive(true), []);

  const choose = useCallback((i: number) => {
    if (intent.current) clearTimeout(intent.current);
    intent.current = null;
    setActive((was) => {
      if (was !== i) setDir(i > was ? 1 : -1);
      return i;
    });
  }, []);
  // A mouse passing over a name on its way elsewhere should not flip the detail: wait a moment first.
  const hover = useCallback((i: number) => {
    if (intent.current) clearTimeout(intent.current);
    intent.current = setTimeout(() => choose(i), 110);
  }, [choose]);
  const leave = useCallback(() => {
    if (intent.current) clearTimeout(intent.current);
    intent.current = null;
  }, []);
  useEffect(() => leave, [leave]);

  // The marker beside the chosen name: it slides from one name to the next.
  useEffect(() => {
    if (!live) return;
    const place = () => {
      const el = names.current[active], host = root.current;
      if (!el || !host) return;
      const a = el.getBoundingClientRect(), b = host.getBoundingClientRect();
      setMark({ top: a.top - b.top, height: a.height });
    };
    place();
    const watch = new ResizeObserver(place);
    if (root.current) watch.observe(root.current);
    return () => watch.disconnect();
  }, [live, active]);

  return (
    <div ref={root} className="svc" data-live={live ? "" : undefined} data-dir={dir}>
      {live && mark && <span className="svc-mark" aria-hidden="true" style={{ top: mark.top, height: mark.height }} />}
      {services.map((service, i) => {
        const on = !live || i === active;
        return (
          <div className="svc-row" key={service.id} data-on={on ? "" : undefined}>
            <h3 className="svc-head"><button
              type="button"
              className="svc-name"
              aria-expanded={on}
              aria-controls={`svc-${service.id}`}
              ref={(el) => { names.current[i] = el; }}
              onClick={() => choose(i)}
              onPointerEnter={(event) => { if (event.pointerType === "mouse") hover(i); }}
              onPointerLeave={leave}
              onFocus={() => choose(i)}
            >
              <span className="svc-title">{service.title}</span>
              <span className="svc-arrow" aria-hidden="true">→</span>
            </button></h3>
            <div className="svc-panel" id={`svc-${service.id}`} hidden={!on}>
              <div className="svc-stage"><div className="svc-device"><ServiceScreen id={service.id} /></div></div>
              <p className="svc-lead">{service.lead}</p>
              <p className="svc-examples">{service.examples}</p>
              <p>{service.detail}</p>
              <h4>A good place to start</h4>
              <p>{service.fit}</p>
              <a className="text-link" href="#contact">{service.talk}</a>
            </div>
          </div>
        );
      })}
    </div>
  );
}
