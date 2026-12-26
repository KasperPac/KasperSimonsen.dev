import type { Metadata } from "next";
import Image from "next/image";
import { AgencyFooter, AgencyHeader } from "@/agency/Chrome";
import { slides } from "@/content/screens";
import { work } from "@/content/work";

export const metadata: Metadata = {
  title: "Our work — KS Agency",
  description: "Websites, apps and business tools KS Agency has built, and what each one was for.",
};

/** The plain list of projects, inside the agency's own pages. The interactive office shows the same work. */
export default function AgencyWork() {
  return <>
    <a className="skip-link" href="#main">Skip to content</a>
    <AgencyHeader current="/agency/work" />
    <main id="main" className="work-page">
      <div className="wrap">
        <header className="work-head">
          <h1>Our work</h1>
          <p>Websites, apps and business tools we’ve built, and what each one was for.</p>
          <a className="text-link" href="/office">Or see them in our interactive office <span aria-hidden="true">↗</span></a>
        </header>
        <ul className="work-list">
          {work.map((item) => {
            const shot = slides.find((slide) => slide.slug === item.slug)?.shot;
            return (
              <li key={item.slug}>
                <a href={`/agency/work/${item.slug}`}>
                  {shot && <span className="work-shot"><Image src={shot.src} alt={shot.alt} width={1280} height={720} sizes="(max-width: 800px) 92vw, 600px" /></span>}
                  <span className="work-meta">{item.years}</span>
                  <h2>{item.name}</h2>
                  <p>{item.headline}</p>
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </main>
    <AgencyFooter />
  </>;
}
