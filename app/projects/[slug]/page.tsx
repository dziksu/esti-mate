import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import {
  AlertTriangle,
  ArrowLeft,
  Bot,
  Check,
  ChevronDown,
  CircleCheck,
  FileText,
  HelpCircle,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import AppShell from "@/app/components/app-shell";
import { ArtifactStrip, initials, PhaseIcon, RiskBadge, StatusBadge } from "@/app/components/estimate-ui";
import { formatDate, formatMoney } from "@/lib/estimate";
import { getProject } from "@/lib/projects";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  await connection();
  const estimate = await getProject((await params).slug);
  return estimate
    ? { title: `${estimate.project.name} — EstiMate`, description: estimate.project.summary }
    : { title: "Nie znaleziono wyceny — EstiMate" };
}

export default async function ProjectPage({ params }: Props) {
  await connection();
  const { slug } = await params;
  const estimate = await getProject(slug);
  if (!estimate) notFound();

  const { project, summary, phases, scope, risks, timeline } = estimate;

  return (
    <AppShell active="Projekty">
      <header className="detail-topbar">
        <div className="breadcrumb"><Link href="/"><ArrowLeft size={15} /> Wszystkie wyceny</Link><span>/</span><strong>{project.name}</strong></div>
        <div className="generation-meta"><Bot size={15} /><span>Run <strong>{estimate.generator.runId}</strong></span><i /><span>{formatDate(estimate.generatedAt)}</span></div>
      </header>
      <main className="detail-content">
        <section className="project-heading">
          <span className="project-avatar-large">{initials(project.client)}</span>
          <div>
            <div className="project-heading-meta"><StatusBadge status={project.status} /><span>EST / {project.slug.toUpperCase()}</span></div>
            <h1>{project.name}</h1>
            <p>{project.client} · {project.summary}</p>
          </div>
          <span className="source-count"><FileText size={15} /><span><strong>{estimate.sourceFiles.length}</strong> źródło</span></span>
        </section>

        <section className="detail-metrics">
          <div><span>Wartość oczekiwana</span><strong>{formatMoney(summary.totalNet, project.currency)}</strong><small>netto · bufor {summary.contingencyPercent}%</small></div>
          <div><span>Planowany zakres</span><strong>{summary.totalHours} godz.</strong><small>{summary.hoursLow}–{summary.hoursHigh} h w scenariuszach</small></div>
          <div><span>Harmonogram</span><strong>{summary.durationWeeksLow}–{summary.durationWeeksHigh} tyg.</strong><small>zależności uwzględnione</small></div>
          <div><span>Pewność estymacji</span><strong className={`confidence-${summary.confidenceLabel}`}>{summary.confidence}%</strong><small>{scope.openQuestions.length} otwarte pytania</small></div>
        </section>

        <nav className="section-nav" aria-label="Sekcje projektu">
          <a href="#estymacja">Estymacja</a><a href="#zakres">Zakres</a><a href="#ryzyka">Ryzyka <span>{risks.length}</span></a><a href="#harmonogram">Harmonogram</a><a href="#zrodla">Źródła</a>
        </nav>

        <div className="estimate-layout" id="estymacja">
          <section className="panel breakdown-panel">
            <div className="panel-heading"><div><h2>Rozbicie prac</h2><p>Kliknij etap, aby zobaczyć zadania i założenia kosztowe</p></div><span className="readonly-mini"><ShieldCheck size={14} /> Tylko odczyt</span></div>
            <div className="phase-list">
              {phases.map((phase, index) => (
                <details className="phase-item" key={phase.id} open={index === 0}>
                  <summary>
                    <PhaseIcon phase={phase} />
                    <span className="phase-copy"><strong>{phase.name}</strong><small>{phase.description}</small></span>
                    <span className="phase-hours"><strong>{phase.hoursExpected} h</strong><small>{Math.round((phase.hoursExpected / summary.totalHours) * 100)}% całości</small></span>
                    <strong className="phase-price">{formatMoney(phase.cost, project.currency)}</strong>
                    <ChevronDown size={17} />
                  </summary>
                  <div className="task-table">
                    <div className="task-row task-head"><span>Zadanie</span><span>Rola</span><span>Zakres h</span><span>PERT</span><span>Koszt</span></div>
                    {phase.tasks.map((task) => (
                      <div className="task-row" key={task.id}>
                        <span><strong>{task.name}</strong><small>{task.source ?? "Estimator assumption"}</small></span>
                        <span>{task.role}</span>
                        <span>{task.hoursLow}–{task.hoursHigh}</span>
                        <strong>{task.hoursExpected} h</strong>
                        <strong>{formatMoney(task.cost, project.currency)}</strong>
                      </div>
                    ))}
                  </div>
                </details>
              ))}
            </div>
            <div className="breakdown-footer"><span><CircleCheck size={15} /> Fazy i zadania zrekonsyliowane</span><strong>{summary.totalHours} h · {formatMoney(summary.baseCost, project.currency)}</strong></div>
          </section>

          <aside className="estimate-side">
            <section className="panel total-card">
              <div><span className="section-kicker">Podsumowanie</span><h2>{formatMoney(summary.totalNet, project.currency)}</h2><p>oczekiwana wartość netto</p></div>
              <div className="phase-bar">{phases.map((phase) => <i key={phase.id} style={{ width: `${(phase.cost / summary.baseCost) * 100}%`, background: phase.color }} />)}</div>
              <div className="cost-lines">
                <span><span>Prace projektowe</span><strong>{formatMoney(summary.baseCost, project.currency)}</strong></span>
                <span><span>Bufor ryzyka · {summary.contingencyPercent}%</span><strong>{formatMoney(summary.contingencyAmount, project.currency)}</strong></span>
              </div>
              <div className="price-range"><span>Zakres planistyczny</span><strong>{formatMoney(summary.priceLow, project.currency)} — {formatMoney(summary.priceHigh, project.currency)}</strong></div>
            </section>
            <section className="panel confidence-card">
              <div className="confidence-ring" style={{ "--confidence": `${summary.confidence * 3.6}deg` } as React.CSSProperties}><span>{summary.confidence}%</span></div>
              <div><strong>{summary.confidenceLabel === "high" ? "Wysoka" : summary.confidenceLabel === "medium" ? "Średnia" : "Niska"} pewność</strong><p>Wynik obliczony według rubryki z instrukcji.</p></div>
            </section>
            <section className="panel generator-card"><Sparkles size={18} /><div><span>Wygenerowano przez</span><strong>{estimate.generator.name}</strong><small>{estimate.generator.model ?? "model not recorded"}</small></div></section>
          </aside>
        </div>

        <section className="scope-section" id="zakres">
          <div className="section-heading"><span className="section-kicker">Zakres</span><h2>Co obejmuje ta wersja?</h2><p>Granice wynikają ze źródeł i jawnych założeń agenta.</p></div>
          <div className="scope-grid">
            <article className="panel scope-primary">
              <h3>Cele biznesowe</h3>
              {scope.objectives.map((item) => <p className="objective" key={item}>{item}</p>)}
              <div className="scope-divider" />
              <h3>W zakresie</h3>
              <div className="check-list">{scope.inScope.map((item) => <span key={item}><i><Check size={13} /></i>{item}</span>)}</div>
            </article>
            <article className="panel scope-secondary">
              <h3>Poza zakresem</h3>
              <div className="excluded-list">{scope.outOfScope.map((item) => <span key={item}>{item}</span>)}</div>
              <div className="scope-divider" />
              <h3>Deliverables</h3>
              <div className="deliverable-list">{scope.deliverables.map((item) => <span key={item}><FileText size={14} />{item}</span>)}</div>
            </article>
            <article className="panel assumptions-panel">
              <div className="panel-heading"><div><h3>Założenia</h3><p>Jawne warunki, na których opiera się wycena</p></div><span className="count-badge">{scope.assumptions.length}</span></div>
              {scope.assumptions.map((item, index) => (
                <div className="assumption-row" key={item.id}><span>{String(index + 1).padStart(2, "0")}</span><p>{item.text}</p><RiskBadge level={item.impact} /></div>
              ))}
            </article>
          </div>
        </section>

        <section className="risks-section" id="ryzyka">
          <div className="section-heading"><span className="section-kicker">Ryzyka i pytania</span><h2>Co może zmienić wycenę?</h2><p>Najważniejsze niewiadome są widoczne przed zatwierdzeniem proposal.</p></div>
          <div className="risks-grid">
            <article className="panel risks-card">
              <div className="panel-heading"><div><h3>Ryzyka projektowe</h3><p>Wpływ na nakład i harmonogram</p></div><AlertTriangle size={18} /></div>
              {risks.map((risk) => (
                <div className="risk-row" key={risk.id}>
                  <RiskBadge level={risk.impact} />
                  <span><strong>{risk.title}</strong><small>{risk.mitigation}</small></span>
                  <span><small>Możliwy wpływ</small><strong>+{risk.impactHoursLow}–{risk.impactHoursHigh} h</strong></span>
                </div>
              ))}
            </article>
            <article className="panel questions-card">
              <div className="panel-heading"><div><h3>Otwarte pytania</h3><p>W kolejności wpływu</p></div><HelpCircle size={18} /></div>
              {scope.openQuestions.map((question, index) => (
                <div className="question-row" key={question.id}><span>{index + 1}</span><p>{question.text}</p><RiskBadge level={question.impact} /></div>
              ))}
            </article>
          </div>
        </section>

        <section className="timeline-section" id="harmonogram">
          <div className="section-heading"><span className="section-kicker">Harmonogram</span><h2>{summary.durationWeeksLow}–{summary.durationWeeksHigh} tygodni do wdrożenia</h2><p>{timeline.note}</p></div>
          <div className="panel timeline-card">
            <div className="timeline-scale">{Array.from({ length: summary.durationWeeksHigh }, (_, index) => <span key={index}>W{index + 1}</span>)}</div>
            {timeline.milestones.map((milestone, index) => (
              <div className="timeline-row" key={milestone.name}>
                <span><i>{index + 1}</i><strong>{milestone.name}</strong></span>
                <div><i style={{ left: `${((milestone.weekStart - 1) / summary.durationWeeksHigh) * 100}%`, width: `${((milestone.weekEnd - milestone.weekStart + 1) / summary.durationWeeksHigh) * 100}%` }} /></div>
                <small>W{milestone.weekStart}–W{milestone.weekEnd}</small>
              </div>
            ))}
          </div>
        </section>

        <section className="sources-section" id="zrodla">
          <div className="section-heading"><span className="section-kicker">Audytowalność</span><h2>Źródła i artefakty</h2><p>Każdy agent run zachowuje ślad materiałów oraz osobne dokumenty do review.</p></div>
          <ArtifactStrip />
          <div className="panel source-list">
            {estimate.sourceFiles.map((file) => <div key={file.path}><span><FileText size={17} /></span><span><strong>{file.path}</strong><small>{file.note ?? file.kind}</small></span><span>{file.kind}</span></div>)}
          </div>
        </section>
      </main>
    </AppShell>
  );
}
