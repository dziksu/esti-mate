import { connection } from "next/server";
import AppShell from "@/app/components/app-shell";
import { Topbar } from "@/app/components/estimate-ui";
import { readWorkspaceConfig } from "@/lib/workspace-config";
import SettingsForm from "./settings-form";

export default async function SettingsPage() {
  await connection();
  const config = await readWorkspaceConfig();

  return (
    <AppShell active="Ustawienia">
      <Topbar eyebrow="Lokalna konfiguracja estymatora" title="Stawki i konfiguracja" status="Zapisywalne" statusNote="zmiany trafiają do pliku" />
      <main className="content settings-content">
        <section className="settings-intro">
          <div><span className="section-kicker">Ustawienia workspace</span><h2>Jedno źródło reguł dla UI i agentów.</h2></div>
          <p>Zapisane wartości są odczytywane przez Codex, Claude i Copilot podczas kolejnego ręcznego generowania estymacji. Gotowe wyceny pozostają niezmiennymi snapshotami.</p>
        </section>
        <SettingsForm config={config} />
      </main>
    </AppShell>
  );
}
