import { useEffect, useRef, useState } from "react";

export interface RunTarget { id: string; label: string; kind: "App" | "Project" }

export default function RunDialog({ targets, onLaunch, onCancel }: {
  targets: RunTarget[];
  onLaunch: (target: RunTarget) => void;
  onCancel: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState("");
  const matches = targets.filter(t => (t.label + " " + t.id).toLowerCase().includes(query.trim().toLowerCase()));
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return <dialog ref={ref} aria-labelledby="run-title" onCancel={onCancel} className="m-auto w-96 max-w-[92vw] rounded-t-lg border-2 border-blue-800 bg-[#ece9d8] p-0 text-slate-900 shadow-xl">
    <h2 id="run-title" className="xp-title-gradient px-3 py-1 text-sm font-bold text-white">Run</h2>
    <div className="space-y-3 p-4">
      <label className="block text-sm font-semibold" htmlFor="run-search">Open an app or project</label>
      <input id="run-search" autoFocus className="xp-inset w-full bg-white px-2 py-1.5 text-sm" value={query} onChange={e => setQuery(e.target.value)}
        onKeyDown={e => { if (e.key === "Enter" && matches.length) { e.preventDefault(); onLaunch(matches[0]); } }} />
      <div className="xp-inset max-h-52 overflow-y-auto bg-white p-1">
        {matches.map(t => <button key={t.kind + t.id} className="flex w-full items-baseline justify-between gap-3 px-2 py-1.5 text-left text-sm hover:bg-blue-100 focus-visible:bg-blue-100" onClick={() => onLaunch(t)}>
          {t.label}<span className="text-xs text-slate-600">{t.kind}</span></button>)}
        {!matches.length && <p role="status" className="p-2 text-sm">No matches.</p>}
      </div>
      <div className="flex justify-end gap-2"><button className="xp-btn text-xs" disabled={!matches.length} onClick={() => onLaunch(matches[0])}>Open</button><button className="xp-btn text-xs" onClick={onCancel}>Cancel</button></div>
    </div>
  </dialog>;
}
