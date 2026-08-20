import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Bot,
  CalendarDays,
  Check,
  ChevronRight,
  CircleCheck,
  Clock3,
  Code2,
  Database,
  FileCheck2,
  FileText,
  Gauge,
  Layers3,
  Palette,
  Search,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Estimate, EstimatePhase, formatDate, formatMoney, ProjectStatus } from "@/lib/estimate";

const statusCopy: Record<ProjectStatus, string> = {
  draft: "Wersja robocza",
  review: "Do weryfikacji",
  ready: "Gotowa",
};

export function StatusBadge({ status }: { status: ProjectStatus }) {
  return <span className={`status-badge status-${status}`}><i />{statusCopy[status]}</span>;
}

export function Topbar({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <header className="topbar">
      <div><span className="page-eyebrow">{eyebrow}</span><h1>{title}</h1></div>
      <div className="readonly-pill"><span /><strong>Read-only</strong><small>odświeżane z plików projektu</small></div>
    </header>
  );
}

export function MetricCard({ icon: Icon, label, value, note, tone }: {
  icon: typeof Gauge;
  label: string;
  value: string;
  note: string;
  tone: string;
}) {
  return (
    <article className="metric-card">
      <span className={`metric-icon metric-${tone}`}><Icon size={19} /></span>
      <div><span>{label}</span><strong>{value}</strong><small>{note}</small></div>
    </article>
  );
}

export function ProjectTable({ projects }: { projects: Estimate[] }) {
  return (
    <section className="panel projects-panel" id="projekty">
      <div className="panel-heading">
        <div><h2>Wygenerowane wyceny</h2><p>Projekty znalezione w katalogu <code>projects/*/output</code></p></div>
        <span className="count-badge">{projects.length}</span>
      </div>
      <div className="table-toolbar">
        <div className="search-shell"><Search size={16} /><span>Projekty są indeksowane podczas renderowania</span></div>
        <span className="server-label"><Database size={14} /> Server Components</span>
      </div>
      <div className="project-table">
        <div className="project-row project-row-head"><span>Projekt</span><span>Status</span><span>Wartość</span><span>Pewność</span><span /></div>
        {projects.map((estimate) => (
          <Link className="project-row" href={`/projects/${estimate.project.slug}`} key={estimate.project.slug}>
            <span className="project-identity">
              <span className="client-avatar">{initials(estimate.project.client)}</span>
              <span><strong>{estimate.project.name}</strong><small>{estimate.project.client} · {formatDate(estimate.project.updatedAt)}</small></span>
            </span>
            <StatusBadge status={estimate.project.status} />
            <strong>{formatMoney(estimate.summary.totalNet, estimate.project.currency)}</strong>
            <span className="confidence-cell"><span>{estimate.summary.confidence}%</span><i><b style={{ width: `${estimate.summary.confidence}%` }} /></i></span>
            <ChevronRight size={17} />
          </Link>
        ))}
        {projects.length === 0 && (
          <div className="empty-state"><FileText size={25} /><strong>Brak wygenerowanych wycen</strong><p>Dodaj materiały i uruchom agenta poleceniem pokazanym obok.</p></div>
        )}
      </div>
    </section>
  );
}

export function AgentRunCard() {
  return (
    <aside className="panel agent-card" id="konfiguracja">
      <div className="agent-card-top"><span><Bot size={20} /></span><div><strong>Ręczne uruchomienie</strong><small>Agent pracuje poza aplikacją</small></div></div>
      <p>Dodaj brief do <code>projects/&lt;slug&gt;/input</code>, a następnie poproś agenta o wykonanie skillu:</p>
      <div className="command-box"><span>›</span><code>$estimate-project projects/&lt;slug&gt;</code></div>
      <div className="agent-steps">
        <span><i>1</i><span><strong>Czyta źródła</strong><small>Briefy, dokumentację i dane</small></span></span>
        <span><i>2</i><span><strong>Generuje artefakty</strong><small>Analiza, scope, estimate, proposal</small></span></span>
        <span><i>3</i><span><strong>Waliduje wynik</strong><small>PERT, koszty i kontrakt JSON</small></span></span>
      </div>
      <div className="agent-note"><ShieldCheck size={16} /><span>Panel nigdy nie wysyła danych do modelu.</span></div>
    </aside>
  );
}

export function MethodCard() {
  return (
    <section className="method-grid" id="metodyka">
      <article className="method-intro">
        <span className="section-kicker">Wersjonowana metodyka</span>
        <h2>Każda liczba ma źródło i założenie.</h2>
        <p>Agent oddziela fakty od założeń, rozbija pracę na zadania, liczy trzy scenariusze i obniża confidence za istotne niewiadome.</p>
        <Link href="/projects/finflow-mobile">Zobacz przykładową wycenę <ArrowRight size={15} /></Link>
      </article>
      <article className="method-flow">
        <div><span className="flow-icon"><FileText size={18} /></span><span><strong>Materiały</strong><small>pliki wejściowe</small></span></div>
        <ArrowRight size={17} />
        <div><span className="flow-icon"><Sparkles size={18} /></span><span><strong>Analiza</strong><small>agent + instrukcje</small></span></div>
        <ArrowRight size={17} />
        <div><span className="flow-icon"><FileCheck2 size={18} /></span><span><strong>Artefakty</strong><small>walidowane pliki</small></span></div>
      </article>
    </section>
  );
}

export function PhaseIcon({ phase }: { phase: EstimatePhase }) {
  const Icon = phase.id.includes("ux") ? Palette : phase.id.includes("front") ? Code2 : phase.id.includes("back") ? Database : phase.id.includes("qa") ? ShieldCheck : Layers3;
  return <span className="phase-icon" style={{ color: phase.color, background: `${phase.color}16` }}><Icon size={18} /></span>;
}

export function RiskBadge({ level }: { level: "low" | "medium" | "high" }) {
  const copy = { low: "Niskie", medium: "Średnie", high: "Wysokie" }[level];
  return <span className={`risk-badge risk-${level}`}>{copy}</span>;
}

export function ArtifactStrip() {
  return (
    <div className="artifact-strip" id="artefakty">
      {[
        ["estimate.json", "Dane dla UI"],
        ["analysis.md", "Decyzje i dowody"],
        ["scope.md", "Granice zakresu"],
        ["proposal.md", "Oferta dla klienta"],
      ].map(([file, label]) => (
        <div key={file}><span><CircleCheck size={15} /></span><span><strong>{file}</strong><small>{label}</small></span></div>
      ))}
    </div>
  );
}

export function RatesPanel({ estimate }: { estimate: Estimate }) {
  return (
    <section className="rates-section" id="stawki">
      <div className="section-heading">
        <span className="section-kicker">Stawki użyte przez agenta</span>
        <h2>Baza kosztowa tej wyceny</h2>
        <p>Wartości są odczytywane z artefaktu i nie można ich zmienić w panelu.</p>
      </div>
      <div className="rates-grid">
        {estimate.rates.map((rate) => (
          <article className="panel rate-card" key={rate.role}>
            <span>{initials(rate.role)}</span>
            <div><strong>{rate.role}</strong><small>stawka godzinowa</small></div>
            <strong>{formatMoney(rate.hourlyRate, estimate.project.currency)}<small>/h</small></strong>
          </article>
        ))}
      </div>
    </section>
  );
}

export function initials(name: string) {
  return (name.match(/\b\p{L}/gu) ?? ["E", "M"]).slice(0, 2).join("").toUpperCase();
}

export const detailIconSet = { AlertTriangle, CalendarDays, Clock3, Gauge, Check };
