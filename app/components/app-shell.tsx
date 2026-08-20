import Link from "next/link";
import {
  BookOpenText,
  ChevronDown,
  CircleDollarSign,
  FileStack,
  FolderKanban,
  LayoutDashboard,
  Settings,
  Sparkles,
  Users,
} from "lucide-react";
import type { ReactNode } from "react";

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
  { label: "Stawki", href: "/#stawki", icon: Users },
];

export default function AppShell({ children, active = "Przegląd" }: { children: ReactNode; active?: string }) {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-brand"><Brand /></div>
        <div className="workspace-switcher">
          <span className="workspace-avatar">OS</span>
          <span><small>Workspace</small><strong>Orbit Studio</strong></span>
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
        <div className="readonly-card">
          <span><CircleDollarSign size={17} /></span>
          <div><strong>Tryb read-only</strong><small>Dane tworzy agent LLM</small></div>
        </div>
        <Link className="nav-item" href="/#konfiguracja"><Settings size={18} /><span>Konfiguracja</span></Link>
        <div className="user-card">
          <span className="user-avatar">BR</span>
          <span><strong>Benjamin Rast</strong><small>Reviewer</small></span>
        </div>
      </aside>
      <div className="app-main">{children}</div>
    </div>
  );
}

