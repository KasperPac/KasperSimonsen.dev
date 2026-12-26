import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { AgencyFooter, AgencyHeader } from "@/agency/Chrome";
import { slides } from "@/content/screens";
import { findWork, work } from "@/content/work";

type Params = Promise<{ slug: string }>;

export const dynamicParams = false;

export function generateStaticParams() {
  return work.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const item = findWork((await params).slug);
  if (!item) return {};
  return { title: `${item.name} — KS Agency`, description: item.description };
}

export default async function AgencyProject({ params }: { params: Params }) {
  const { slug } = await params;
  const item = findWork(slug);
  if (!item) notFound();
  const shots = slides.filter((slide) => slide.slug === slug).map((slide) => slide.shot);
  const at = work.indexOf(item);
  const next = work[(at + 1) % work.length];
  return <>
    <a className="skip-link" href="#main">Skip to content</a>
    <AgencyHeader current="/agency/work" />
    <main id="main" className="work-page">
      <article className="wrap project">
        <a className="text-link project-back" href="/agency/work"><span aria-hidden="true">←</span> All work</a>
        <header className="project-head">
          <span className="work-meta">{item.years}</span>
          <h1>{item.name}</h1>
          <p>{item.headline}</p>
        </header>
        {shots[0] && <div className="work-shot project-shot"><Image src={shots[0].src} alt={shots[0].alt} width={1280} height={720} sizes="(max-width: 1100px) 92vw, 1040px" priority /></div>}
        <div className="project-body">
          {item.intro.map((p, i) => <p key={i} className="project-intro">{p}</p>)}
          {item.sections.map((s) => (
            <section key={s.title}>
              <h2>{s.title}</h2>
              {s.paras.map((p, i) => <p key={i}>{p}</p>)}
            </section>
          ))}
          {item.liveUrl && <p><a className="text-link" href={item.liveUrl} target="_blank" rel="noreferrer">Visit the live site <span aria-hidden="true">↗</span></a></p>}
        </div>
        {shots.length > 1 && <div className="project-more">{shots.slice(1).map((shot) => <div key={shot.src} className="work-shot"><Image src={shot.src} alt={shot.alt} width={1280} height={720} sizes="(max-width: 800px) 92vw, 600px" /></div>)}</div>}
        <nav className="project-next" aria-label="More work">
          <a href={`/agency/work/${next.slug}`}><span className="work-meta">Next</span><strong>{next.name}</strong><span>{next.headline}</span></a>
          <a className="button" href="/agency#contact">Let’s talk <span aria-hidden="true">↗</span></a>
        </nav>
      </article>
    </main>
    <AgencyFooter />
  </>;
}
