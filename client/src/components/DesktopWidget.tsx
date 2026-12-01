import { ArrowRight, User } from "lucide-react";
import featuredThumbnail from "@/assets/featured-interview.jpg";
import type { Project } from "@/lib/content";

export default function DesktopWidget({ project, onOpen }: { project: Project; onOpen: () => void }) {
  return (
    <aside className="absolute top-5 right-5 z-10 w-72 overflow-hidden rounded-t-lg border border-blue-800 bg-[#f2f1e9] shadow-lg">
      <div className="xp-title-gradient flex items-center gap-2 px-3 py-1 text-xs font-bold text-white"><User size={14} /> Portfolio</div>
      <div className="p-4">
        <div className="flex items-center gap-3">
          <img src="/profile.png" alt="" className="h-12 w-12 rounded-sm border border-slate-300 object-cover" />
          <div><h1 className="text-lg font-bold leading-tight">Hardik Hathwal</h1><p className="text-sm text-slate-700">AI-focused full-stack developer</p></div>
        </div>
        <div className="mt-4 overflow-hidden rounded-sm border border-slate-300 bg-white">
          {project.screenshot && <img alt="" src={project.slug === "anime-interview-app" ? featuredThumbnail : project.screenshot} className="w-full h-24 object-cover object-top" />}
          <div className="p-3">
            <p className="mb-2 text-sm font-semibold">{project.title}</p>
            <button className="xp-btn inline-flex items-center gap-2 text-xs" onClick={onOpen}>View featured project <ArrowRight size={14} /></button>
          </div>
        </div>
      </div>
    </aside>
  );
}
