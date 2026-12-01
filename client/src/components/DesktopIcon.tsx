import type { MouseEventHandler, ReactNode } from "react";

interface Props {
  icon: ReactNode;
  label: string;
  onClick: () => void;
  onContextMenu?: MouseEventHandler<HTMLButtonElement>;
}

export default function DesktopIcon({ icon, label, onClick, onContextMenu }: Props) {
  return (
    <button className="desktop-shortcut flex w-24 shrink-0 flex-col items-center gap-1 rounded p-1 text-white"
      title={label} aria-label={label} onClick={onClick} onContextMenu={onContextMenu}
      onKeyDown={e => {
        if (onContextMenu && (e.key === "ContextMenu" || (e.shiftKey && e.key === "F10"))) {
          e.preventDefault();
          const bounds = e.currentTarget.getBoundingClientRect();
          e.currentTarget.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, clientX: bounds.left, clientY: bounds.bottom }));
        }
      }}>
      <span aria-hidden="true" className="grid h-12 w-12 place-items-center drop-shadow-md">{icon}</span>
      <span className="line-clamp-2 text-center text-xs font-medium leading-tight">{label}</span>
    </button>
  );
}
