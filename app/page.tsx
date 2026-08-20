import { Clock3, Coins, FolderKanban, Gauge, Sparkles } from "lucide-react";
import { connection } from "next/server";
import AppShell from "./components/app-shell";
import { AgentRunCard, ArtifactStrip, MethodCard, MetricCard, ProjectTable, RatesPanel, Topbar } from "./components/estimate-ui";
import { loadWorkspace } from "@/lib/projects";
import { formatMoney } from "@/lib/estimate";

export default async function Home() {
  await connection();
  const { projects, diagnostics } = await loadWorkspace();
  const totalValue = projects.reduce((sum, project) => sum + project.summary.totalNet, 0);
  const totalHours = projects.reduce((sum, project) => sum + project.summary.totalHours, 0);
  const averageConfidence = projects.length
    ? Math.round(projects.reduce((sum, project) => sum + project.summary.confidence, 0) / projects.length)
    : 0;
  const currency = projects[0]?.project.currency ?? "PLN";

  return (
    <AppShell>
      <Topbar eyebrow="Artefakty agentów · lokalny workspace" title="Przegląd wycen" />
      <main className="content dashboard-content">
        <section className="hero-panel">
          <div className="hero-glow hero-glow-one" /><div className="hero-glow hero-glow-two" />
          <div className="hero-copy">
            <span className="hero-label"><Sparkles size={14} /> EstiMate workspace</span>
            <h2>Wycena, którą można prześledzić do źródła.</h2>
            <p>Agent analizuje materiały ręcznie na Twoje polecenie. Ten panel tylko pokazuje wynik — scope, ryzyka, godziny i propozycję.</p>
            <div className="hero-meta"><span><i /> Bez połączenia z LLM</span><span><i /> Dane z lokalnych plików</span></div>
          </div>
          <div className="hero-visual" aria-hidden="true">
            <div className="preview-card preview-card-back"><span /><span /><span /></div>
            <div className="preview-card">
              <div className="preview-line"><span>ESTIMATE / REVIEW</span><Sparkles size={15} /></div>
              <strong>{projects[0] ? formatMoney(projects[0].summary.totalNet, currency) : "—"}</strong>
              <small>{projects[0] ? `${projects[0].summary.totalHours} godz. · ${projects[0].summary.durationWeeksLow}–${projects[0].summary.durationWeeksHigh} tyg.` : "Oczekiwanie na artefakty"}</small>
              <div className="preview-chart">{[36, 61, 48, 83, 72, 94, 78].map((height, index) => <i style={{ height: `${height}%` }} key={index} />)}</div>
            </div>
          </div>
        </section>

        <section className="stats-grid" aria-label="Statystyki workspace">
          <MetricCard icon={Coins} label="Wartość wycen" value={formatMoney(totalValue, currency)} note="wartość oczekiwana netto" tone="purple" />
          <MetricCard icon={FolderKanban} label="Projekty" value={String(projects.length)} note={`${projects.filter((item) => item.project.status === "review").length} do weryfikacji`} tone="blue" />
          <MetricCard icon={Gauge} label="Średnia pewność" value={`${averageConfidence}%`} note="według rubryki confidence" tone="green" />
          <MetricCard icon={Clock3} label="Łączny nakład" value={`${totalHours} h`} note="oczekiwany scenariusz PERT" tone="orange" />
        </section>

        {diagnostics.length > 0 && (
          <section className="diagnostics-panel">
            <strong>{diagnostics.length} projekt(y) wymagają poprawy artefaktów.</strong>
            <span>Uruchom <code>bun run validate:projects</code>, aby zobaczyć szczegóły.</span>
          </section>
        )}

        <div className="dashboard-grid">
          <ProjectTable projects={projects} />
          <AgentRunCard />
        </div>
        {projects[0] && <ArtifactStrip />}
        <MethodCard />
        {projects[0] && <RatesPanel estimate={projects[0]} />}
      </main>
    </AppShell>
  );
}
