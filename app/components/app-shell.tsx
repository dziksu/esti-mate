import Link from "next/link";
import {
  BookOpenText,
  ChevronDown,
  FileStack,
  FolderKanban,
  LayoutDashboard,
  Settings,
  Sparkles,
} from "lucide-react";
import type { ReactNode } from "react";
import { readWorkspaceConfig } from "@/lib/workspace-config";

function Brand() {
  return (
    <Link className="brand-lockup" href="/" aria-label="EstiMate — strona główna">
      <span className="brand-mark"><Sparkles size={18} strokeWidth={2.4} /></span>
      <span className="brand-name">Esti<span>Mate</span></span>
    </Link>
  );
}

const navigation = [
  { label: "Przegląd", href: "/", icon: LayoutDashboard },
  { label: "Projekty", href: "/#projekty", icon: FolderKanban },
  { label: "Metodyka", href: "/#metodyka", icon: BookOpenText },
  { label: "Artefakty", href: "/#artefakty", icon: FileStack },
  { label: "Ustawienia", href: "/settings", icon: Settings },
];

export default async function AppShell({ children, active = "Przegląd" }: { children: ReactNode; active?: string }) {
  const config = await readWorkspaceConfig();
  const workspaceInitials = (config.workspaceName.match(/\b\p{L}/gu) ?? ["E", "M"]).slice(0, 2).join("").toUpperCase();

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-brand"><Brand /></div>
        <div className="workspace-switcher">
          <span className="workspace-avatar">{workspaceInitials}</span>
          <span><small>Workspace</small><strong>{config.workspaceName}</strong></span>
          <ChevronDown size={15} />
        </div>
        <nav className="sidebar-nav" aria-label="Główna nawigacja">
          <span className="nav-label">Workspace</span>
          {navigation.map(({ label, href, icon: Icon }) => (
            <Link className={active === label ? "nav-item nav-item-active" : "nav-item"} href={href} key={label}>
              <Icon size={18} strokeWidth={2} /><span>{label}</span>
            </Link>
          ))}
        </nav>
        <div className="sidebar-spacer" />
        <div className="workspace-card">
          <span><Settings size={17} /></span>
          <div><strong>Lokalna konfiguracja</strong><small>Ustawienia i artefakty w plikach</small></div>
        </div>
        <div className="user-card">
          <span className="user-avatar">BR</span>
          <span><strong>Benjamin Rast</strong><small>Reviewer</small></span>
        </div>
      </aside>
      <div className="app-main">{children}</div>
    </div>
  );
}
