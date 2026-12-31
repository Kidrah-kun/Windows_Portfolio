import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ArrowLeft, ExternalLink, Folder, Github, Grid2X2, Link, List, Pin, Search } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { getProjects, type Project } from "@/lib/content";

function ProjectLinks({ project }: { project: Project }) {
  return <>
    {project.github && <a className="project-link" href={project.github} target="_blank" rel="noreferrer"><Github size={14} /> GitHub</a>}
    {project.evidence && <a className="project-link" href={project.evidence} target="_blank" rel="noreferrer"><ExternalLink size={14} /> View results</a>}
    {project.live && <a className="project-link" href={project.live} target="_blank" rel="noreferrer"><ExternalLink size={14} /> Live demo</a>}
  </>;
}

interface ShortcutControls {
  pinned?: string[];
  onTogglePin?: (slug: string) => void;
}

function Properties({ project, pinned, onTogglePin }: { project: Project } & ShortcutControls) {
  const [section, setSection] = useState("Overview");
  const [copyStatus, setCopyStatus] = useState("");
  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopyStatus("Link copied");
    } catch {
      setCopyStatus("Copy the project URL below.");
    }
  }
  return <article aria-label="Project properties" className="space-y-3">
    <header className="flex items-center gap-3 py-1">
      <Folder size={32} className="shrink-0 fill-amber-200 text-amber-700" />
      <div><h2 className="text-xl font-bold">{project.title}</h2><p className="text-xs text-slate-600">Project properties · {project.date}</p></div>
    </header>
    <div>
      <div className="flex flex-wrap" role="group" aria-label="Property sections">
        {["Overview", "Engineering", ...(project.screenshot ? ["Screenshots"] : [])].map(name =>
          <button className="property-tab" aria-pressed={section === name} key={name} onClick={() => setSection(name)}>{name}</button>)}
      </div>
      <section className="border border-slate-300 bg-white p-4 text-sm leading-relaxed sm:text-base" aria-label={section}>
        {section === "Overview" && <><p>{project.description}</p><p className="mt-3 text-sm text-slate-600">{project.tech.join(" · ")}</p></>}
        {section === "Engineering" && <>
          <ul className="list-disc space-y-2 pl-5">{project.highlights.map(h => <li key={h}>{h}</li>)}</ul>
          {project.body && <div className="project-notes mt-4 border-t pt-3"><ReactMarkdown>{project.body}</ReactMarkdown></div>}
        </>}
        {section === "Screenshots" && <figure><a href={project.screenshot} target="_blank" rel="noreferrer" aria-label={'Open full-size screenshot of ' + project.title}>
          <img src={project.screenshot} alt={project.title + " interface"} className="w-full" /></a>
          {project.screenshotCaption && <figcaption className="mt-3 text-sm leading-relaxed text-slate-700">{project.screenshotCaption}</figcaption>}
        </figure>}
      </section>
    </div>
    <div className="flex flex-wrap items-center gap-3"><ProjectLinks project={project} /><button className="project-link" onClick={copyLink}><Link size={14} /> Copy project link</button>
      {onTogglePin && <button className="project-link" onClick={() => onTogglePin(project.slug)}><Pin size={14} />
        {pinned?.includes(project.slug) ? "Remove desktop shortcut" : "Create desktop shortcut"}
      </button>}
    </div>
    <p role="status" className="text-xs">{copyStatus}</p>
    {copyStatus.startsWith("Copy the") && <input className="xp-inset w-full p-2 text-sm" aria-label="Project URL" readOnly value={window.location.href} onFocus={e => e.target.select()} />}
  </article>;
}

export default function ProjectsContent({ pinned, onTogglePin }: ShortcutControls) {
  const [query, setQuery] = useState("");
  const [params, setParams] = useSearchParams();
  const [view, setView] = useState<"Grid" | "List">("Grid");
  const projects = useMemo(getProjects, []);
  const selected = projects.find(p => p.slug === params.get("project"));
  const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const matches = projects.filter(project => {
    const searchable = [project.title, project.description, project.category, ...project.tech].join(" ").toLowerCase();
    return words.every(word => searchable.includes(word));
  });
  const categories = [...new Set(matches.map(p => p.category))];
  function select(slug?: string) {
    const next = new URLSearchParams(params);
    if (slug) next.set("project", slug);
    else next.delete("project");
    setParams(next);
  }
  function changeView(mode: typeof view) {
    setView(mode);
    if (params.has("project")) select();
  }
  return <div className="space-y-4 p-3 sm:p-4">
    <nav className="flex items-center justify-between gap-2 border-b border-slate-300 pb-2" aria-label="Explorer controls">
      <button className="xp-btn flex items-center gap-1 text-xs disabled:opacity-50" disabled={!params.has("project")} onClick={() => select()}><ArrowLeft size={14} /> Back</button>
      <div className="flex gap-1">{(["Grid", "List"] as const).map(mode =>
        <button className="xp-btn flex items-center gap-1 text-xs aria-pressed:font-bold" key={mode} aria-pressed={!selected && view === mode} onClick={() => changeView(mode)}>
          {mode === "Grid" ? <Grid2X2 size={14} /> : <List size={14} />}{mode}
        </button>)}</div>
    </nav>
    {!selected && <div role="search" aria-label="Project search" className="flex flex-wrap items-center gap-2">
      <label className="xp-inset flex min-w-40 flex-1 items-center gap-2 bg-white px-2">
        <Search size={15} aria-hidden="true" />
        <input aria-label="Search projects" className="min-w-0 flex-1 bg-transparent py-1.5 text-sm" type="search" value={query}
          placeholder="Search by project or technology" onChange={e => setQuery(e.target.value)} />
      </label>
      <button className="xp-btn text-xs disabled:opacity-50" disabled={!query} onClick={() => setQuery("")}>Clear search</button>
    </div>}
    {params.has("project") && !selected && <p role="status">This project could not be found. Browse the projects below.</p>}
    {selected ? <Properties key={selected.slug} project={selected} pinned={pinned} onTogglePin={onTogglePin} /> : !matches.length ? <p className="py-5 text-sm">No matching projects.</p> : view === "List" ? (
      <table className="explorer-table w-full table-fixed text-left text-sm">
        <caption className="sr-only">Projects by name, technology stack, and date</caption>
        <thead><tr><th className="w-[40%]">Name</th><th>Stack</th><th className="w-[22%]">Date</th></tr></thead>
        <tbody>{matches.map(p => <tr key={p.slug}>
          <td><button className="text-left font-semibold text-blue-900 underline-offset-2 hover:underline" onClick={() => select(p.slug)}>{p.title}</button></td>
          <td>{p.tech.join(", ")}</td><td>{p.date}</td>
        </tr>)}</tbody>
      </table>
    ) : categories.map(category => <section key={category}>
      <h2 className="mb-2 border-b border-slate-300 pb-1 text-sm font-bold text-blue-900">{category}</h2>
      <div className="grid gap-3 sm:grid-cols-2">{matches.filter(p => p.category === category).map(p =>
        <article key={p.slug} className="overflow-hidden rounded-sm border border-slate-300 bg-white hover:border-blue-500 focus-within:border-blue-500">
          <button className="block w-full text-left hover:bg-blue-50" onClick={() => select(p.slug)} aria-label={p.title}>
            {p.screenshot && <img loading="lazy" src={p.screenshot} alt="" className="h-28 w-full border-b object-cover object-top" />}
            <span className="block px-3 pt-2 font-bold text-blue-950">{p.title}</span>
            <span className="mx-3 my-2 line-clamp-2 text-sm leading-relaxed text-slate-700">{p.description}</span>
          </button>
          <div className="flex flex-wrap items-center gap-3 px-3 pb-3"><ProjectLinks project={p} /></div>
        </article>)}</div>
    </section>)}
    {!selected && <p role="status" className="border-t border-slate-300 pt-2 text-xs text-slate-600">{words.length ? `${matches.length} of ${projects.length} projects` : `${projects.length} projects`}</p>}
  </div>;
}
