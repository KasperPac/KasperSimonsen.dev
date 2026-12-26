import Image from "next/image";
import { AgentScreen, EnquiryScreen } from "./AgentExample";
import ServiceSketch from "./ServiceSketch";
import { heroAdmin, heroImages, heroPlan, type HeroAnswerId } from "./content";

/*
 * The screen shown under the headline for each answer. Three are real work, on a tablet or a phone built
 * from 3D parts in CSS (no canvas, no model files).
 * Two are drawn examples, and the caption beside them says they are made up. All are pictures, not
 * controls.
 */

type Shot = { src: string; width: number; height: number; alt: string };

const layers = (count: number) => Array.from({ length: count }, (_, z) => <i key={z} style={{ "--z": z + 1 } as React.CSSProperties} />);

/** A tablet built from 3D parts: the glass in front, the edge of the case behind it. */
function Tablet({ children }: { children: React.ReactNode }) {
  return <div className="dev-tablet">{layers(6)}<div className="dev-screen">{children}</div></div>;
}

function Shot({ image, first }: { image: Shot; first?: boolean }) {
  return <Image src={image.src} alt={image.alt} width={image.width} height={image.height} sizes="(max-width: 900px) 80vw, 1100px" loading="eager" fetchPriority={first ? "high" : "auto"} />;
}

/** A phone with a body: the screen in front, the edge of the case behind it. */
function Phone({ image, small }: { image: Shot; small?: boolean }) {
  return (
    <div className={small ? "dev-phone dev-phone-small" : "dev-phone"} aria-hidden={image.alt ? undefined : true}>
      {layers(7)}
      <div className="dev-phone-face"><Image src={image.src} alt={image.alt} width={image.width} height={image.height} sizes="400px" loading="eager" /></div>
    </div>
  );
}

function Plate({ children }: { children: React.ReactNode }) {
  return <div aria-hidden="true" style={{ display: "contents" }}><Tablet><div className="lead-plate">{children}</div></Tablet></div>;
}

const vars = (values: Record<string, number>) => values as React.CSSProperties;

type AppFrame = { client: string; mark: string; app: string; nav: readonly string[]; page: string; user: { name: string; initials: string }; title: string; status: string };

/** What every drawn client app shares: the client's own sidebar, then the page's heading and status. HeroDevices.tsx paints the same. */
function AppShell({ app, crumb, facts, children }: { app: AppFrame; crumb: string; facts?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="lead-app">
      <aside>
        <div className="lead-app-brand"><i>{app.mark}</i><span><strong>{app.client}</strong>{app.app}</span></div>
        <nav>{app.nav.map((name) => <b key={name} data-on={name === app.page || undefined}>{name}</b>)}</nav>
        <small><i>{app.user.initials}</i>{app.user.name}</small>
      </aside>
      <div className="lead-app-main">
        <header><div><small>{crumb}</small><strong>{app.title}<em>{app.status}</em></strong></div>{facts}</header>
        {children}
      </div>
    </div>
  );
}

/** The made-up office app on its morning page. */
function AdminScreen() {
  const app = heroAdmin;
  return (
    <AppShell app={app} crumb={app.date}>
      <div className="lead-stats">{app.stats.map((stat) => <div key={stat.label}><small>{stat.label}</small><strong>{stat.value}</strong></div>)}</div>
      <div className="lead-log">
        <strong>{app.heading}</strong>
        <p>{app.columns.map((name) => <span key={name}>{name}</span>)}</p>
        <ul>{app.rows.map((item) => <li key={item.time}><span>{item.time}</span><span>{item.task}</span><span>{item.record}</span><span><i />{app.done}</span></li>)}</ul>
      </div>
    </AppShell>
  );
}

/** The made-up client job tracker, open on a job's timeline. */
function PlanScreen() {
  const plan = heroPlan;
  const weeks = vars({ "--weeks": plan.weeks.length });
  return (
    <AppShell app={plan} crumb={`${plan.page} / ${plan.job}`} facts={<dl>{plan.facts.map((fact) => <div key={fact.label}><dt>{fact.label}</dt><dd>{fact.value}</dd></div>)}</dl>}>
        <div className="lead-app-tabs">{plan.tabs.map((name) => <b key={name} data-on={name === plan.tab || undefined}>{name}</b>)}</div>
        <div className="lead-gantt-weeks" style={weeks}><span>Task</span><div>{plan.weeks.map((week) => <span key={week}>{week}</span>)}</div></div>
        <ul className="lead-gantt" style={weeks}>
          {plan.tasks.map((task) => (
            <li key={task.name}>
              <span>{task.name}</span><i>{task.who}</i>
              <div>
                <b data-state={task.length ? task.state : "end"} style={vars({ "--s": task.start, "--l": task.length, "--p": task.progress })}>
                  {task.state === "active" && <><u />{Math.round(task.progress * 100)}%</>}
                </b>
              </div>
            </li>
          ))}
          <li className="lead-gantt-today" style={vars({ "--s": plan.today })}><span>Today</span></li>
        </ul>
    </AppShell>
  );
}

export function AnswerScreen({ id }: { id: HeroAnswerId }) {
  switch (id) {
    case "website":
      return <><Tablet><Shot image={heroImages.siteDesktop} first /></Tablet><Phone image={heroImages.sitePhone} small /></>;
    case "app":
      return <div className="lead-phone-slot"><Phone image={heroImages.booking} /></div>;
    case "quoting":
      return <Tablet><Shot image={heroImages.register} /></Tablet>;
    case "admin":
      return <Plate><AdminScreen /></Plate>;
    case "processes":
      return <Plate><PlanScreen /></Plate>;
  }
}

/** What the screen turns into as the band rises: the made-up agent example from the AI section. */
export function AgentShot() {
  return <Plate><div className="lead-agent"><EnquiryScreen /><AgentScreen /></div></Plate>;
}

/** The device shown beside each service. Digital support has no screenshot yet, so its tablet carries the sketch. */
export function ServiceScreen({ id }: { id: "websites" | "software" | "automation" | "support" }) {
  switch (id) {
    case "websites":
      return <AnswerScreen id="website" />;
    case "software":
      return <><Tablet><Shot image={heroImages.register} /></Tablet><Phone image={heroImages.booking} small /></>;
    case "automation":
      return <AnswerScreen id="admin" />;
    case "support":
      return <Plate><div className="svc-sketch"><ServiceSketch service="support" /></div></Plate>;
  }
}
