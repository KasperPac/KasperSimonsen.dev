/** The agency's header and footer for its pages away from the home page (the home page has its own, with the hero's slot). */
function Mark() {
  return <img src="/agency/ks-mark.svg" width="68" height="56" alt="KS" />;
}

const nav = [["Services", "/agency#services"], ["AI & agents", "/agency#ai-agents"], ["Our work", "/agency/work"]] as const;

export function AgencyHeader({ current }: { current?: string }) {
  const links = nav.map(([label, href]) => <a key={href} href={href} aria-current={href === current ? "page" : undefined}>{label}</a>);
  return (
    <div className="agency-bar"><header className="agency-header wrap">
      <a className="brand" href="/agency" aria-label="KS Agency home"><Mark /><span>KS Agency<br /><small>Melbourne, Australia</small></span></a>
      <nav className="desktop-nav sub-nav" aria-label="Main navigation">{links}</nav>
      <a className="button nav-contact" href="/agency#contact">Let’s talk <span aria-hidden="true">↗</span></a>
      <details className="mobile-nav"><summary>Menu</summary><nav aria-label="Mobile navigation">{links}<a href="/agency#contact">Contact</a></nav></details>
    </header></div>
  );
}

export function AgencyFooter() {
  return (
    <footer className="wrap agency-footer">
      <a className="brand" href="/agency"><Mark /><span>KS Agency<br /><small>Melbourne, Australia</small></span></a>
      <p>Websites, AI and practical support.</p>
      <div><a href="/agency/work">Our work</a><a href="/office">Interactive office</a><a href="/agency#contact">Contact</a></div>
    </footer>
  );
}
