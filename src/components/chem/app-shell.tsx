import { useState, type ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  BarChart3,
  BookOpen,
  Box,
  ChevronsLeft,
  Database,
  FileDown,
  FolderOpen,
  GitCompare,
  GraduationCap,
  LayoutDashboard,
  Menu,
  Orbit,
  PenTool,
  Search,
  Settings,
  Shuffle,
  X,
} from "lucide-react";
import { useStore } from "@/lib/store";
import logo from "@/assets/srm_logo.jpeg.asset.json";

export const NAV = [
  { to: "/", label: "Overview", icon: LayoutDashboard },
  { to: "/studio", label: "2D Molecule Studio", icon: PenTool },
  { to: "/explorer", label: "3D Molecular Explorer", icon: Box },
  { to: "/properties", label: "Molecular Properties", icon: BarChart3 },
  { to: "/compare", label: "Structure Comparison", icon: GitCompare },
  { to: "/similarity", label: "Similarity Search", icon: Search },
  { to: "/database", label: "Chemical Database", icon: Database },
  { to: "/conformers", label: "Conformational Analysis", icon: Orbit },
  { to: "/reactions", label: "Reaction Explorer", icon: Shuffle },
  { to: "/learn", label: "Learning Centre", icon: BookOpen },
  { to: "/quiz", label: "Quizzes", icon: GraduationCap },
  { to: "/reports", label: "Reports & Exports", icon: FileDown },
  { to: "/projects", label: "Saved Projects", icon: FolderOpen },
  { to: "/settings", label: "Settings & Help", icon: Settings },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [open, setOpen] = useState(false);
  const path = useRouterState({ select: (s) => s.location.pathname });
  const { current } = useStore();

  const nav = (
    <nav className="flex flex-col gap-0.5 p-2" aria-label="Main">
      {NAV.map(({ to, label, icon: Icon }) => {
        const active = to === "/" ? path === "/" : path.startsWith(to);
        return (
          <Link
            key={to}
            to={to}
            onClick={() => setOpen(false)}
            title={collapsed ? label : undefined}
            className={`group relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
              active ? "bg-sidebar-accent text-foreground" : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-foreground"
            }`}
          >
            {active && <span className="absolute inset-y-1.5 left-0 w-0.5 rounded-full bg-primary" />}
            <Icon className={`h-4 w-4 shrink-0 ${active ? "text-primary" : ""}`} />
            {!collapsed && <span className="truncate">{label}</span>}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-screen">
      <aside
        className={`sticky top-0 hidden h-screen shrink-0 flex-col border-r border-sidebar-border bg-sidebar transition-[width] md:flex ${
          collapsed ? "w-16" : "w-64"
        }`}
      >
        <div
          className={`flex h-14 border-b border-sidebar-border ${
            collapsed ? "flex-col items-center justify-center gap-0.5 px-1" : "items-center gap-2 px-4"
          }`}
        >
          <img
            src={logo.url}
            alt="SRM logo"
            className={`shrink-0 rounded-md border border-sidebar-border bg-card object-contain p-0.5 ${
              collapsed ? "h-6 w-12" : "h-8 w-16"
            }`}
          />
          {!collapsed && <span className="font-semibold tracking-tight">ChemiSpace</span>}
          <button
            onClick={() => setCollapsed((c) => !c)}
            className={`rounded p-1 text-muted-foreground hover:text-foreground ${collapsed ? "" : "ml-auto"}`}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            <ChevronsLeft className={`h-4 w-4 transition-transform ${collapsed ? "rotate-180" : ""}`} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto">{nav}</div>
        {!collapsed && current && (
          <div className="border-t border-sidebar-border p-3 text-xs">
            <div className="text-muted-foreground">Active molecule</div>
            <div className="truncate font-medium">{current.name || "Unnamed"}</div>
            <div className="truncate font-mono text-muted-foreground">{current.smiles}</div>
          </div>
        )}
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border bg-background/90 px-4 backdrop-blur md:hidden">
          <button onClick={() => setOpen(true)} aria-label="Open menu">
            <Menu className="h-5 w-5" />
          </button>
          <img
            src={logo.url}
            alt="SRM logo"
            className="h-8 w-16 shrink-0 rounded-md border border-border bg-card object-contain p-0.5"
          />
          <span className="font-semibold">ChemiSpace</span>
        </header>
        {open && (
          <div className="fixed inset-0 z-40 md:hidden">
            <div className="absolute inset-0 bg-background/80" onClick={() => setOpen(false)} />
            <div className="absolute inset-y-0 left-0 w-72 overflow-y-auto border-r border-sidebar-border bg-sidebar">
              <div className="flex h-14 items-center justify-between px-4">
                <span className="flex items-center gap-2">
                  <img
                    src={logo.url}
                    alt="SRM logo"
                    className="h-8 w-16 shrink-0 rounded-md border border-sidebar-border bg-card object-contain p-0.5"
                  />
                  <span className="font-semibold">ChemiSpace</span>
                </span>
                <button onClick={() => setOpen(false)} aria-label="Close menu">
                  <X className="h-5 w-5" />
                </button>
              </div>
              {nav}
            </div>
          </div>
        )}
        <main className="mx-auto w-full max-w-7xl flex-1 p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}
