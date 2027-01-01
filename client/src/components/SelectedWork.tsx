import { ArrowRight } from "lucide-react";
import { useSearchParams } from "react-router-dom";

import { getProjects } from "@/lib/content";

const demos = getProjects().filter(p => p.live && ["agent-reliability-lab", "shortlist"].includes(p.slug));

const highlights = [
  ["anime-interview-app", "Ani-Interview", "React, Express and MongoDB"],
  ["agent-reliability-lab", "Agent Reliability Lab", "520 synthetic trials across six suites"],
  ["malware-detection-ml", "Malware classification", "0.9879 test ROC AUC on EMBER 2018"],
];

export default function SelectedWork({ onOpen }: { onOpen?: (slug: string) => void }) {
  const [params, setParams] = useSearchParams();
  function select(slug: string) {
    if (onOpen) return onOpen(slug);
    const next = new URLSearchParams(params);
    next.set("project", slug);
    setParams(next);
  }
  return <section aria-label="Selected work" className="mt-3 text-left">
    <p className="text-xs xl:text-sm leading-relaxed">B.Tech AI · Class of 2028<br />Interned at NIT Jalandhar and AIDEN</p>
    <div className="mt-3 overflow-hidden rounded border border-slate-300 bg-white text-slate-900 divide-y">
      {highlights.map(([slug, title, detail]) =>
        <button key={slug} onClick={() => select(slug)} className="flex w-full items-center justify-between px-3 py-2 text-left hover:bg-blue-50 focus-visible:bg-blue-100">
          <span><strong className="block text-sm text-blue-900">{title}</strong><span className="block text-xs xl:text-sm">{detail}</span></span>
          <ArrowRight size={14} aria-hidden />
        </button>)}
    </div>
    <nav aria-label="Live projects" className="mt-2 flex items-center justify-between gap-2 text-xs xl:text-sm">
      <a href="/recruiter.html" className="font-bold underline underline-offset-2">Recruiter view</a>
      {demos.map(project => (
        <a key={project.slug} href={project.live} target="_blank" rel="noreferrer"
          className="py-1 underline underline-offset-2">
          {project.slug === "shortlist" ? "Shortlist" : "Agent Lab"} ↗
        </a>
      ))}
    </nav>
    <div className="mt-2 flex justify-between text-sm font-semibold underline underline-offset-2">
      <a href="/Hardik-Hathwal.pdf" target="_blank" rel="noreferrer">Résumé (PDF)</a>
      <a href="mailto:hardikhathwal.work@gmail.com">Email me</a>
    </div>
  </section>;
}
