import { User } from "lucide-react";
import SelectedWork from "./SelectedWork";

export default function DesktopWidget({ onOpen }: { onOpen: (slug: string) => void }) {
  return (
    <aside className="absolute top-5 right-5 z-10 w-72 lg:w-80 xl:w-96 max-h-[calc(100dvh-5rem)] overflow-auto rounded-t-lg border border-blue-800 bg-[#f2f1e9] shadow-lg">
      <div className="xp-title-gradient flex items-center gap-2 px-3 py-1 text-xs font-bold text-white"><User size={14} /> Portfolio</div>
      <div className="p-4">
        <div className="flex items-center gap-3">
          <img src="/profile.png" alt="" className="h-12 w-12 rounded-sm border border-slate-300 object-cover" />
          <div><h1 className="text-lg font-bold leading-tight">Hardik Hathwal</h1><p className="text-sm text-slate-700">Full-stack and applied AI</p></div>
        </div>
        <SelectedWork onOpen={onOpen} />
      </div>
    </aside>
  );
}
