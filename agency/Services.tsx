"use client";

import { useEffect, useState } from "react";
import { ServiceScreen } from "./HeroScreens";
import { services } from "./content";

/*
 * Services as a bold menu down the left, with the chosen service's detail on the right. On a phone the
 * detail opens under the name instead. Without JavaScript every service is open, one under the other.
 */
export default function Services() {
  const [live, setLive] = useState(false);
  const [active, setActive] = useState(0);
  useEffect(() => setLive(true), []);

  return (
    <div className="svc" data-live={live ? "" : undefined}>
      {services.map((service, i) => {
        const on = !live || i === active;
        return (
          <div className="svc-row" key={service.id} data-on={on ? "" : undefined}>
            <h3 className="svc-head"><button
              type="button"
              className="svc-name"
              aria-expanded={on}
              aria-controls={`svc-${service.id}`}
              onClick={() => setActive(i)}
              onPointerEnter={(event) => { if (event.pointerType === "mouse") setActive(i); }}
              onFocus={() => setActive(i)}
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
