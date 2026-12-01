import { useState, useCallback, useEffect, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { getProjects } from "@/lib/content";
import RunDialog, { type RunTarget } from "@/components/RunDialog";
import { AnimatePresence } from "framer-motion";
import { User, Code, FolderOpen, FileText, Mail, Terminal, Briefcase, Award } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import blissWallpaper from "@/assets/xp-bliss.jpg";
import BootScreen from "@/components/BootScreen";
import XPWindow from "@/components/XPWindow";
import Taskbar from "@/components/Taskbar";
import StartMenu from "@/components/StartMenu";
import DesktopIcon from "@/components/DesktopIcon";
import ContextMenu from "@/components/ContextMenu";
import DesktopWidget from "@/components/DesktopWidget";
import MobileShell from "@/components/MobileShell";
import AboutContent from "@/components/windows/AboutContent";
import TechStackContent from "@/components/windows/TechStackContent";
import ProjectsContent from "@/components/windows/ProjectsContent";
import ResumeContent from "@/components/windows/ResumeContent";
import ContactContent from "@/components/windows/ContactContent";
import TerminalContent from "@/components/windows/TerminalContent";
import ExperienceContent from "@/components/windows/ExperienceContent";
import CertificatesContent from "@/components/windows/CertificatesContent";

interface WindowState {
  id: string;
  title: string;
  icon: React.ReactNode;
  isOpen: boolean;
  isMinimized: boolean;
  isMaximized: boolean;
  zIndex: number;
  defaultPosition: { x: number; y: number };
  defaultSize: { width: number; height: number };
}

const defaultWindows: WindowState[] = [
  { id: "about", title: "About Me", icon: <User className="w-4 h-4 text-primary-foreground" />, isOpen: false, isMinimized: false, isMaximized: false, zIndex: 1, defaultPosition: { x: 80, y: 40 }, defaultSize: { width: 650, height: 520 } },
  { id: "techstack", title: "Tech Stack", icon: <Code className="w-4 h-4 text-primary-foreground" />, isOpen: false, isMinimized: false, isMaximized: false, zIndex: 1, defaultPosition: { x: 150, y: 60 }, defaultSize: { width: 680, height: 550 } },
  { id: "projects", title: "My Projects", icon: <FolderOpen className="w-4 h-4 text-primary-foreground" />, isOpen: false, isMinimized: false, isMaximized: false, zIndex: 1, defaultPosition: { x: 200, y: 50 }, defaultSize: { width: 720, height: 530 } },
  { id: "resume", title: "Resume - Notepad", icon: <FileText className="w-4 h-4 text-primary-foreground" />, isOpen: false, isMinimized: false, isMaximized: false, zIndex: 1, defaultPosition: { x: 120, y: 70 }, defaultSize: { width: 650, height: 560 } },
  { id: "certificates", title: "Certificates - Preview", icon: <Award className="w-4 h-4 text-primary-foreground" />, isOpen: false, isMinimized: false, isMaximized: false, zIndex: 1, defaultPosition: { x: 140, y: 65 }, defaultSize: { width: 700, height: 500 } },
  { id: "experience", title: "Experience - Explorer", icon: <Briefcase className="w-4 h-4 text-primary-foreground" />, isOpen: false, isMinimized: false, isMaximized: false, zIndex: 1, defaultPosition: { x: 160, y: 55 }, defaultSize: { width: 680, height: 540 } },
  { id: "contact", title: "Contact - Outlook Express", icon: <Mail className="w-4 h-4 text-primary-foreground" />, isOpen: false, isMinimized: false, isMaximized: false, zIndex: 1, defaultPosition: { x: 180, y: 45 }, defaultSize: { width: 700, height: 480 } },
  { id: "terminal", title: "Command Prompt", icon: <Terminal className="w-4 h-4 text-primary-foreground" />, isOpen: false, isMinimized: false, isMaximized: false, zIndex: 1, defaultPosition: { x: 100, y: 80 }, defaultSize: { width: 640, height: 420 } },
];

const desktopIcons = [
  { id: "about", label: "About Me", icon: <User className="w-8 h-8" /> },
  { id: "techstack", label: "Tech Stack", icon: <Code className="w-8 h-8" /> },
  { id: "projects", label: "My Projects", icon: <FolderOpen className="w-8 h-8" /> },
  { id: "certificates", label: "Certificates", icon: <Award className="w-8 h-8" /> },
  { id: "experience", label: "Experience", icon: <Briefcase className="w-8 h-8" /> },
  { id: "resume", label: "Resume.pdf", icon: <FileText className="w-8 h-8" /> },
  { id: "contact", label: "Contact Me", icon: <Mail className="w-8 h-8" /> },
  { id: "terminal", label: "Terminal", icon: <Terminal className="w-8 h-8" /> },
];

const windowContent: Record<string, React.ReactNode> = {
  about: <AboutContent />,
  techstack: <TechStackContent />,
  certificates: <CertificatesContent />,
  experience: <ExperienceContent />,
  resume: <ResumeContent />,
  contact: <ContactContent />,
};

const shortcutKey = "portfolio.desktop.shortcuts";

function readShortcuts(): string[] {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(shortcutKey) ?? "[]");
    return Array.isArray(stored) ? [...new Set(stored.filter((slug): slug is string => typeof slug === "string"))] : [];
  } catch {
    return [];
  }
}

const Index = () => {
  const isMobile = useIsMobile();
  const [bootReplay, setBootReplay] = useState(false);
  const [runOpen, setRunOpen] = useState(false);
  const [params, setParams] = useSearchParams();
  const projectSlug = params.get("project");
  const projects = useMemo(getProjects, []);
  const featured = projects.find(p => p.slug === "anime-interview-app") ?? projects[0];
  const runTargets: RunTarget[] = [
    ...desktopIcons.map(app => ({ id: app.id, label: app.label, kind: "App" as const })),
    ...projects.map(p => ({ id: p.slug, label: p.title, kind: "Project" as const })),
  ];
  const [windows, setWindows] = useState<WindowState[]>(defaultWindows);
  const [startMenuOpen, setStartMenuOpen] = useState(false);
  const [showDesktop, setShowDesktop] = useState(false);
  const [pinned, setPinned] = useState(readShortcuts);
  const [shortcutNotice, setShortcutNotice] = useState("");
  function togglePin(slug: string) {
    const next = pinned.includes(slug) ? pinned.filter(pin => pin !== slug) : [...pinned, slug];
    setPinned(next);
    try {
      localStorage.setItem(shortcutKey, JSON.stringify(next));
      setShortcutNotice("");
    } catch {
      setShortcutNotice("Shortcut changes apply for this visit. Browser storage is unavailable.");
    }
  }
  useEffect(() => {
    const sync = (event: StorageEvent) => {
      if (event.key === shortcutKey || event.key === null) setPinned(readShortcuts());
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  const [arranged, setArranged] = useState(false);

  const [contextMenu, setContextMenu] = useState<{ x: number; y: number; slug?: string } | null>(null);

  useEffect(() => {
    if (!startMenuOpen && !contextMenu) return;
    const dismissOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setStartMenuOpen(false);
        setContextMenu(null);
      }
    };
    window.addEventListener("keydown", dismissOnEscape);
    return () => window.removeEventListener("keydown", dismissOnEscape);
  }, [startMenuOpen, contextMenu]);

  const openWindow = useCallback((id: string) => {
    setShowDesktop(false);
    setStartMenuOpen(false);
    setContextMenu(null);
    setWindows(prev =>
      prev.map(w =>
        w.id === id
          ? { ...w, isOpen: true, isMinimized: false, zIndex: Math.max(10, ...prev.map(item => item.zIndex)) + 1 }
          : w
      )
    );
  }, []);

  useEffect(() => {
    if (projectSlug && !isMobile) openWindow("projects");
  }, [projectSlug, isMobile, openWindow]);

  function openProject(slug: string) {
    const next = new URLSearchParams(params);
    next.set("project", slug);
    setParams(next);
    openWindow("projects");
  }

  const closeWindow = useCallback((id: string) => {
    if (id === "projects" && projectSlug) {
      const next = new URLSearchParams(params);
      next.delete("project");
      setParams(next, { replace: true });
    }
    setWindows(prev => prev.map(w => w.id === id ? { ...w, isOpen: false, isMinimized: false, isMaximized: false } : w));
  }, [params, projectSlug, setParams]);

  const minimizeWindow = useCallback((id: string) => {
    setWindows(prev => prev.map(w => w.id === id ? { ...w, isMinimized: true } : w));
  }, []);

  const maximizeWindow = useCallback((id: string) => {
    setWindows(prev => prev.map(w => w.id === id ? { ...w, isMaximized: !w.isMaximized } : w));
  }, []);

  const handleTaskbarClick = useCallback((id: string) => {
    const win = windows.find(w => w.id === id);
    if (!win) return;
    setStartMenuOpen(false);
    setContextMenu(null);
    if (showDesktop || win.isMinimized || windows.some(w => w.isOpen && !w.isMinimized && w.zIndex > win.zIndex)) {
      openWindow(id);
    } else {
      minimizeWindow(id);
    }
  }, [windows, minimizeWindow, openWindow, showDesktop]);

  const handleContextMenu = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setContextMenu({ x: e.clientX, y: e.clientY });
    setStartMenuOpen(false);
  }, []);

  const handleContextAction = useCallback((action: string) => {
    switch (action) {
      case "arrange":
        setArranged(current => !current);
        break;
      case "refresh":
        window.location.reload();
        break;
      case "terminal":
        openWindow("terminal");
        break;
      case "properties":
        openWindow("about");
        break;
    }
  }, [openWindow]);

  const activeWindowId = [...windows].filter(w => w.isOpen && !w.isMinimized).sort((a, b) => b.zIndex - a.zIndex)[0]?.id;

  const shortcuts = [
    ...desktopIcons.map(app => ({ ...app, slug: undefined as string | undefined })),
    ...projects.filter(project => pinned.includes(project.slug)).map(project => ({
      id: "pin-" + project.slug, label: project.title, slug: project.slug,
      icon: <span className="relative"><FolderOpen className="w-8 h-8" /><span className="absolute -bottom-1 -left-1 rounded-sm bg-white px-0.5 text-xs font-bold text-blue-800">↗</span></span>,
    })),
  ];
  if (arranged) shortcuts.sort((a, b) => a.label.localeCompare(b.label));

  const replay = bootReplay && <BootScreen onBootComplete={() => setBootReplay(false)} />;

  // ═══ MOBILE LAYOUT ═══
  if (isMobile) {
    return <><MobileShell onBoot={() => setBootReplay(true)} />{replay}</>;
  }

  // ═══ DESKTOP LAYOUT (unchanged) ═══
  return (
    <div
      className="h-screen w-screen overflow-hidden relative select-none scanlines"
      onClick={() => { setStartMenuOpen(false); setContextMenu(null); }}
      onContextMenu={handleContextMenu}
    >
      {/* Desktop Wallpaper */}
      <img
        src={blissWallpaper}
        alt="Desktop wallpaper"
        className="absolute inset-0 w-full h-full object-cover"
        width={1920}
        height={1080}
      />

      {/* Desktop Icons */}
      <div className="absolute top-4 bottom-12 left-4 w-max max-w-[calc(100%-21rem)] grid auto-cols-max grid-flow-col content-start justify-start gap-1 overflow-x-auto z-10 desktop-icons" onClick={e => e.stopPropagation()}>
        {shortcuts.map(icon => (
          <DesktopIcon
            key={icon.id}
            icon={icon.icon}
            label={icon.label}
            onClick={() => icon.slug ? openProject(icon.slug) : openWindow(icon.id)}
            onContextMenu={icon.slug ? event => {
              event.preventDefault();
              event.stopPropagation();
              setStartMenuOpen(false);
              setContextMenu({ x: event.clientX, y: event.clientY, slug: icon.slug });
            } : undefined}
          />
        ))}
      </div>

      {/* Desktop Widget */}
      {featured && <DesktopWidget project={featured} onOpen={() => openProject(featured.slug)} />}

      {/* Windows */}
      <div className="relative z-20">
        <AnimatePresence>
          {windows
            .filter(w => w.isOpen)
            .map(w => (
              <XPWindow
                key={w.id}
                title={w.title}
                icon={w.icon}
                isActive={activeWindowId === w.id}
                isMinimized={showDesktop || w.isMinimized}
                isMaximized={w.isMaximized}
                defaultPosition={w.defaultPosition}
                defaultSize={w.defaultSize}
                onClose={() => closeWindow(w.id)}
                onMinimize={() => minimizeWindow(w.id)}
                onMaximize={() => maximizeWindow(w.id)}
                onFocus={() => openWindow(w.id)}
                zIndex={w.zIndex}
              >
                {w.id === "terminal" ? <TerminalContent onOpenApp={openWindow} onBoot={() => setBootReplay(true)} /> : w.id === "projects" ? <ProjectsContent pinned={pinned} onTogglePin={togglePin} /> : windowContent[w.id]}
              </XPWindow>
            ))}
        </AnimatePresence>
      </div>

      {/* Context Menu */}
      {contextMenu && (
        <ContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          onClose={() => setContextMenu(null)}
          shortcut={Boolean(contextMenu.slug)}
          onAction={action => {
            if (action === "unpin" && contextMenu.slug) {
              if (pinned.includes(contextMenu.slug)) togglePin(contextMenu.slug);
            } else handleContextAction(action);
          }}
        />
      )}

      {/* Start Menu */}
      <AnimatePresence>
        {startMenuOpen && (
          <div onClick={e => e.stopPropagation()}>
            <StartMenu
              onRun={() => { setRunOpen(true); setStartMenuOpen(false); }}
              onOpenWindow={openWindow}
              onClose={() => setStartMenuOpen(false)}
            />
          </div>
        )}
      </AnimatePresence>

      {shortcutNotice && <p role="status" className="fixed bottom-12 left-4 z-50 bg-white p-2 text-xs">{shortcutNotice}</p>}
      {replay}
      {runOpen && <RunDialog targets={runTargets} onCancel={() => {
        setRunOpen(false);
        document.getElementById("start-button")?.focus();
      }} onLaunch={target => {
        setRunOpen(false);
        if (target.kind === "Project") openProject(target.id);
        else openWindow(target.id);
      }} />}

      {/* Taskbar */}
      <div onClick={e => e.stopPropagation()}>
        <Taskbar
          windows={windows
            .filter(w => w.isOpen)
            .map(w => ({
              id: w.id,
              title: w.title,
              icon: w.icon,
              isMinimized: w.isMinimized,
              isActive: !showDesktop && activeWindowId === w.id,
            }))}
          showDesktop={showDesktop}
          onToggleDesktop={() => {
            setShowDesktop(current => !current);
            setStartMenuOpen(false);
            setContextMenu(null);
          }}
          onWindowClick={handleTaskbarClick}
          onStartClick={() => { setContextMenu(null); setStartMenuOpen(prev => !prev); }}
          startMenuOpen={startMenuOpen}
        />
      </div>
    </div>
  );
};

export default Index;
