import "../hero-compare.css";
import type { Metadata } from "next";
import { CONTACT_EMAIL } from "@/content/contact";
import { aiCapabilities, aiCredential, aiExample, aiSteps } from "@/agency/content";
import { exampleScreens } from "@/agency/AgentExample";
import { Mark } from "@/agency/Chrome";
import EnquiryForm from "@/agency/EnquiryForm";
import Services from "@/agency/Services";
import Hero from "@/agency/Hero";
import OfficeInvitation from "@/agency/OfficeInvitation";
import Tick from "@/agency/Tick";

/**
 * Search engines may list this page (Kasper, 27 December 2026). The layout keeps the rest of the agency's
 * pages out: its work pages repeat the projects already listed under /work.
 */
export const metadata: Metadata = {
  alternates: { canonical: "/agency" },
  robots: { index: true, follow: true },
};

const nav = [["Services", "services"], ["AI & agents", "ai-agents"], ["Our work", "work"]] as const;

export default function AgencyPage() {
  return <><script dangerouslySetInnerHTML={{ __html: "document.documentElement.dataset.hero=new URLSearchParams(location.search).get('hero')||'white'" }} />
    <a className="skip-link" href="#main">Skip to content</a>
    <div className="agency-bar"><header className="agency-header wrap">
      <a className="brand" href="/agency" aria-label="KS Agency home"><Mark on="yellow" /><span>KS Agency<br /><small>Melbourne, Australia</small></span></a>
      <span id="lead-slot" className="lead-slot" aria-hidden="true" />
      <nav className="desktop-nav" aria-label="Main navigation">{nav.map(([label, id]) => <a key={id} href={`#${id}`}>{label}</a>)}</nav>
      <a className="button nav-contact" href="#contact">Let’s talk <span aria-hidden="true">↗</span></a>
      <details className="mobile-nav"><summary>Menu</summary><nav aria-label="Mobile navigation">{nav.map(([label, id]) => <a key={id} href={`#${id}`}>{label}</a>)}<a href="#contact">Contact</a></nav></details>
    </header></div>
    <main id="main">
      <Hero />

      <section id="ai-agents" className="ai-section" aria-labelledby="ai-title">
        <div className="wrap">
          <div className="ai-top">
            <div>
              <h2 id="ai-title">Give the busywork<br />a new job description.</h2>
              <div className="ai-credential"><span className="credential-icon"><Tick /></span><div><strong>{aiCredential}</strong><p>Held by the person who leads our AI work.</p></div><a href="https://anthropic-partners.skilljar.com/page/partner-certifications" target="_blank" rel="noopener noreferrer">About the certification <span aria-hidden="true">↗</span></a></div>
            </div>
            <div className="ai-lede">
              <p>We build AI agents that can work with your business tools, understand the task and move work forward. Think preparing a quote, checking a document or gathering everything your team needs to answer an enquiry.</p>
              <a className="text-link" href="#contact">Let’s find your first useful AI project <span aria-hidden="true">↗</span></a>
            </div>
          </div>
          <div className="ai-flow">
            <h3 className="ai-flow-title">What could that look like?</h3>
            <ol className="ai-steps">
              {aiSteps.map((step, index) => {
                const Screen = exampleScreens[index];
                return (
                  <li key={step.title}>
                    <span className="ai-step-number" aria-hidden="true">{index + 1}</span>
                    <h4>{step.title}</h4>
                    <p className="sr-only">{step.text}</p>
                    {Screen ? <Screen /> : null}
                  </li>
                );
              })}
            </ol>
            <p className="ai-example-note">{aiExample.note}</p>
          </div>
          <div className="ai-capabilities">{aiCapabilities.map((capability) => <article key={capability.title}><h3>{capability.title}</h3><p>{capability.description}</p></article>)}</div>
        </div>
      </section>

      <section id="services" className="section wrap" aria-labelledby="services-title">
        <div className="section-heading section-heading-stacked">
          <div><h2 id="services-title">Services we offer</h2></div>
          <p>You might need a new website, a tool for your team, or a hand with what you already have. Start with the problem. We’ll help work out the right next step.</p>
        </div>
        <Services />
      </section>

      <OfficeInvitation />

      <section id="contact" className="contact-section" aria-labelledby="contact-title"><div className="wrap contact-layout"><div className="contact-copy"><h2 id="contact-title">What would make<br />your working day<br />a little easier?</h2><p>Tell us about your business and what you have in mind. It’s fine if you’re still figuring it out.</p><a className="email-link" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a><p className="contact-location">Melbourne, Australia</p></div><EnquiryForm /></div></section>
    </main>
    <footer className="wrap agency-footer"><a className="brand" href="/agency"><Mark on="ink" /><span>KS Agency<br /><small>Melbourne, Australia</small></span></a><p>Websites, AI and practical support.</p><div><a href="/agency/work">Our work</a><a href="/office">Interactive office</a><a href="/services/industrial-automation">Industrial automation <span aria-hidden="true">↗</span></a><a href="#contact">Contact</a></div></footer>
  </>;
}
