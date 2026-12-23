import { about, education, person, project, roles, toolkit, type ProjectId } from "@/lib/content";
import type { SceneName } from "./formations";
import type { HeroName } from "./heroes";
import type { AboutName } from "./abouts";
import type { OdooxName } from "./odooxScenes";
import type { CtrlName } from "./ctrlScenes";
import type { SkillName } from "./skillScenes";
import type { EscName } from "./escScenes";
import type { RoleName } from "./roleScenes";
import type { ContactName } from "./contactScenes";
import World from "./World";

const work: { id: ProjectId; scene: SceneName; facts: [string, string][] }[] = [
  { id: "skinnet", scene: "skin", facts: [["75.21%", "balanced accuracy"], ["0.923", "macro-AUC"]] },
];

function Scene({ name, id, children }: { name: SceneName | HeroName | AboutName | OdooxName | CtrlName | SkillName | EscName | RoleName | ContactName; id: string; children: React.ReactNode }) {
  return (
    <section id={id} data-scene={name} className="scene">
      <div className="copy">{children}</div>
    </section>
  );
}

function Actions() {
  return (
    <div className="actions">
      <a className="btn" href="#odoox">View projects</a>
      <a className="btn quiet" href={person.resume}>Open résumé</a>
    </div>
  );
}
const pitch = "I build AI agents and computer vision into working products.";

const stages = [["Model", "Make sense of raw data"], ["Services", "Give it structure and rules"], ["Interface", "Make it easy to use"]];

function Pins({ items, out }: { items: string[][]; out?: boolean }) {
  return <ol className={out ? "pins out" : "pins"}>{items.map(([name, text]) => <li key={name} data-pin><strong>{name}</strong><span>{text}</span></li>)}</ol>;
}

type Facts = [string, string][];
const odooxFacts: Facts = [["v14 to v18", "Odoo versions"], ["AES-256", "credential encryption"]];

function FactList({ facts }: { facts: Facts }) {
  return <dl className="facts">{facts.map(([n, l]) => <div key={l}><dt>{l}</dt><dd>{n}</dd></div>)}</dl>;
}

function Links({ id }: { id: ProjectId }) {
  const p = project(id);
  return (
    <div className="links">
      {p.link && <a className="btn" href={p.link.href}>{p.link.label}</a>}
      <details>
        <summary>How it works</summary>
        <ul>{p.points.map((x) => <li key={x}>{x}</li>)}</ul>
        <p>Built with {p.stack.join(", ")}.</p>
      </details>
    </div>
  );
}

function Project({ id, facts }: { id: ProjectId; facts: Facts }) {
  const p = project(id);
  return <><h2>{p.name}</h2><p className="lead">{p.summary}</p><FactList facts={facts} /><Links id={id} /></>;
}

function Odoox() {
  const p = project("odoox");
  return (
    <Scene name="robot" id="odoox">
      <h2>{p.name}</h2>
      <div className="say"><p className="lead">{p.summary}</p><Links id="odoox" /></div>
      <FactList facts={odooxFacts} />
    </Scene>
  );
}

const weights = [["Value of a retry", "What another attempt could bring in"], ["Recovers by itself", "The chance it gets paid anyway"]];

function Ctrl() {
  const p = project("ctrl");
  return (
    <Scene name="scale" id="ctrl">
      <h2>{p.name}</h2>
      <p className="lead">{p.summary}</p>
      <div className="say"><Links id="ctrl" /></div>
      <Pins items={weights} out />
    </Scene>
  );
}

// Every skill carries its number so the 3D scene can react to it.
const kit = toolkit.map((t, k) => ({ ...t, first: toolkit.slice(0, k).reduce((n, g) => n + g.items.length, 0) }));
const names = (g: (typeof kit)[number]) => g.items.map((name, n) => <span key={name}><span className="skill" data-skill={g.first + n}>{name}</span>{n < g.items.length - 1 && ", "}</span>);

function Skills() {
  return (
    <Scene name="keyboard" id="skills">
      <h2>Skills</h2>
      <dl className="groups">{kit.map((g, k) => <div key={g.group} data-c={k}><dt>{g.group}</dt><dd>{names(g)}</dd></div>)}</dl>
    </Scene>
  );
}

const escFacts: Facts = [["18,000+", "graph nodes"], ["2,200+", "files"], ["< 50 ms", "sync on save"]];
const reach = [["Button", "Your edit starts here"], ["API", "What the button calls"], ["Database", "What the edit reaches"]];

function Esc() {
  const p = project("esc");
  return (
    <Scene name="trace" id="esc">
      <h2>{p.name}</h2>
      <p className="lead">See what an edit will break before you save it.</p>
      <p>Esc also gives AI coding assistants a memory of your codebase.</p>
      <FactList facts={escFacts} />
      <Links id="esc" />
      <Pins items={reach} />
    </Scene>
  );
}

const [fullStack, aiEngineer, mentor] = roles;
const stack = [["Interface", "Next.js"], ["Services", "FastAPI and LLM agents"], ["Data", "Relational schemas"]];

function RoleText({ role, line }: { role: (typeof roles)[number]; line?: string }) {
  return (
    <>
      <h2>{role.title}</h2>
      <p className="job"><strong>{role.company}</strong>{role.dates}</p>
      {line && <p className="lead">{line}</p>}
      <div className="links"><details><summary>{role.to ? "What I did" : "What I do"}</summary><ul>{role.points.map((p) => <li key={p}>{p}</li>)}</ul></details></div>
    </>
  );
}

const elsewhere = [["LinkedIn", person.linkedin], ["GitHub", person.github], ["Résumé", person.resume]];

function Contact() {
  return (
    <Scene name="chat" id="contact">
      <h2>Let’s build something.</h2>
      <div className="reach">
        <a className="btn" href={`mailto:${person.email}`}>Email me</a>
        <p>{person.email}</p>
        <ul>{elsewhere.map(([name, href]) => <li key={name}><a href={href}>{name}</a></li>)}</ul>
      </div>
    </Scene>
  );
}

export default function Portfolio() {
  return (
    <>
      <a className="skip" href="#odoox">Skip to projects</a>
      <World />
      <header className="top">
        <a href="#home">{person.name}</a>
        <nav aria-label="Main">
          <a href="#odoox">Projects</a><a href="#skills">Skills</a><a href="#experience">Experience</a><a href="#contact">Contact</a>
        </nav>
      </header>
      <main>
        <Scene name="wall" id="home">
          <h1><span className="sr">{person.name}, </span>{person.role}</h1>
          <div className="say"><p className="lead">{pitch}</p><Actions /></div>
        </Scene>

        <Scene name="line" id="about">
          <div className="say"><h2>From raw data to a working product.</h2><p className="lead">{about.lead}</p></div>
          <Pins items={stages} />
        </Scene>

        <Scene name="desk" id="process">
          <h2>I design it, <br />build it <br />and test it.</h2>
          <p className="lead">{about.more}</p>
        </Scene>

        <Odoox />
        <Ctrl />
        {work.map(({ id, scene, facts }) => (
          <Scene key={id} name={scene} id={id}><Project id={id} facts={facts} /></Scene>
        ))}

        <Esc />

        <Skills />

        <Scene name="rocket" id="experience">
          <RoleText role={fullStack} line="I own full stack development of an enterprise SaaS product, from interface to production." />
          <Pins items={stack} out />
        </Scene>

        <Scene name="android" id="ai-engineer">
          <RoleText role={aiEngineer} line="I build and deploy machine learning solutions for industrial and research use." />
        </Scene>

        <Scene name="hall" id="teaching">
          <p className="figure">1,000+</p>
          <p className="lead">students mentored through complete projects. Every seat here is one of the first thousand.</p>
          <RoleText role={mentor} />
        </Scene>

        <Scene name="cap" id="education">
          <h2>{education.degree}</h2>
          <p className="lead">{education.school}, {education.dates}</p>
        </Scene>

        <Contact />
      </main>
    </>
  );
}
