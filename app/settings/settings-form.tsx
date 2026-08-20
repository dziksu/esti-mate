"use client";

import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { Bot, CheckCircle2, CirclePlus, Save, Trash2 } from "lucide-react";
import { saveWorkspaceSettings } from "./actions";
import type { WorkspaceConfig } from "@/lib/workspace-config-schema";
import type { SettingsActionState } from "@/lib/settings-action-state";

const initialState: SettingsActionState = { status: "idle", message: "" };

const aiLevels = [
  {
    value: "minimal",
    title: "Minimalny",
    description: "Agent porządkuje fakty i liczy estymację bez uzupełniania brakującego zakresu.",
  },
  {
    value: "balanced",
    title: "Zbalansowany",
    description: "Agent może przyjąć ostrożne, jawnie opisane założenia tam, gdzie ryzyko jest niewielkie.",
  },
  {
    value: "extended",
    title: "Rozszerzony",
    description: "Agent analizuje też rozsądne warianty rozwiązania, nadal oznaczając każde założenie.",
  },
] as const;

function SaveButton() {
  const { pending } = useFormStatus();
  return (
    <button className="settings-save" type="submit" disabled={pending}>
      <Save size={17} /> {pending ? "Zapisywanie…" : "Zapisz ustawienia"}
    </button>
  );
}

export default function SettingsForm({ config }: { config: WorkspaceConfig }) {
  const [state, formAction] = useActionState(saveWorkspaceSettings, initialState);
  const [currency, setCurrency] = useState(config.currency);
  const [rates, setRates] = useState(() => config.rates.map((rate, index) => ({ ...rate, hourlyRate: String(rate.hourlyRate), key: `rate-${index}` })));

  function addRate() {
    setRates((current) => [...current, { key: `rate-${crypto.randomUUID()}`, role: "", hourlyRate: "200" }]);
  }

  function removeRate(key: string) {
    setRates((current) => current.filter((rate) => rate.key !== key));
  }

  return (
    <form action={formAction} className="settings-form">
      <section className="panel settings-section" id="konfiguracja">
        <div className="settings-section-heading">
          <div><span className="settings-step">01</span><h2>Konfiguracja workspace</h2><p>Domyślne parametry używane przez kolejne uruchomienia estymatora.</p></div>
          <span className="settings-file">config/estimate-settings.json</span>
        </div>
        <div className="settings-fields">
          <label className="field-wide">
            <span>Nazwa workspace</span>
            <input name="workspaceName" defaultValue={config.workspaceName} minLength={1} maxLength={80} required />
          </label>
          <label>
            <span>Waluta</span>
            <input name="currency" value={currency} onChange={(event) => setCurrency(event.target.value.toUpperCase())} minLength={3} maxLength={3} pattern="[A-Za-z]{3}" required />
            <small>Trzyliterowy kod, np. PLN lub EUR</small>
          </label>
          <label>
            <span>Produktywne godziny / tydzień</span>
            <input name="productiveHoursPerWeek" type="number" defaultValue={config.productiveHoursPerWeek} min={1} max={80} step={1} required />
            <small>Podstawa do wyliczania harmonogramu</small>
          </label>
          <label>
            <span>Domyślny bufor ryzyka</span>
            <div className="input-suffix"><input name="defaultContingencyPercent" type="number" defaultValue={config.defaultContingencyPercent} min={0} max={50} step={1} required /><span>%</span></div>
            <small>Używany, gdy brief nie podaje innej wartości</small>
          </label>
        </div>
      </section>

      <section className="panel settings-section" id="ai">
        <div className="settings-section-heading">
          <div><span className="settings-step">02</span><h2>Poziom użycia AI</h2><p>Określa, jak daleko agent może wychodzić poza informacje zapisane w materiałach.</p></div>
          <Bot size={20} />
        </div>
        <div className="ai-level-grid">
          {aiLevels.map((level) => (
            <label className="ai-level-card" key={level.value}>
              <input type="radio" name="aiUsageLevel" value={level.value} defaultChecked={config.aiUsageLevel === level.value} required />
              <span className="ai-radio" />
              <span><strong>{level.title}</strong><small>{level.description}</small></span>
            </label>
          ))}
        </div>
      </section>

      <section className="panel settings-section" id="stawki">
        <div className="settings-section-heading">
          <div><span className="settings-step">03</span><h2>Stawki godzinowe</h2><p>Agent dobiera stawkę do roli przypisanej do każdego zadania.</p></div>
          <button className="settings-add" type="button" onClick={addRate} disabled={rates.length >= 20}><CirclePlus size={17} /> Dodaj rolę</button>
        </div>
        <div className="rate-editor">
          <div className="rate-editor-head"><span>Rola</span><span>Stawka / h</span><span /></div>
          {rates.map((rate) => (
            <div className="rate-editor-row" key={rate.key}>
              <input
                aria-label="Nazwa roli"
                name="rateRole"
                value={rate.role}
                minLength={1}
                maxLength={80}
                onChange={(event) => setRates((current) => current.map((item) => item.key === rate.key ? { ...item, role: event.target.value } : item))}
                placeholder="np. DevOps Engineer"
                required
              />
              <div className="input-suffix rate-amount"><input
                aria-label={`Stawka dla ${rate.role || "nowej roli"}`}
                name="rateAmount"
                type="number"
                value={rate.hourlyRate}
                min={1}
                max={10000}
                step={1}
                onChange={(event) => setRates((current) => current.map((item) => item.key === rate.key ? { ...item, hourlyRate: event.target.value } : item))}
                required
              /><span>{currency || "—"}</span></div>
              <button className="rate-remove" type="button" onClick={() => removeRate(rate.key)} disabled={rates.length === 1} aria-label={`Usuń rolę ${rate.role}`}><Trash2 size={16} /></button>
            </div>
          ))}
        </div>
      </section>

      <div className="settings-action-bar">
        <div className={`settings-feedback feedback-${state.status}`} aria-live="polite">
          {state.status === "success" && <CheckCircle2 size={17} />}
          <span>{state.message || "Zmiany wpłyną na nowe estymacje; istniejące wyniki pozostaną bez zmian."}</span>
          {state.errors && <ul>{state.errors.map((error) => <li key={error}>{error}</li>)}</ul>}
        </div>
        <SaveButton />
      </div>
    </form>
  );
}
