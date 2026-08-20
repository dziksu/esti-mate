"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { type SettingsActionState } from "@/lib/settings-action-state";
import { validateWorkspaceConfig, type AiUsageLevel, type WorkspaceConfig } from "@/lib/workspace-config-schema";
import { writeWorkspaceConfig } from "@/lib/workspace-config";

function formString(value: FormDataEntryValue | null) {
  return typeof value === "string" ? value.trim() : "";
}

async function isLocalRequest() {
  const host = (await headers()).get("host");
  if (!host) return false;

  try {
    const hostname = new URL(`http://${host}`).hostname;
    return hostname === "localhost" || hostname === "127.0.0.1" || hostname === "[::1]" || hostname === "::1";
  } catch {
    return false;
  }
}

export async function saveWorkspaceSettings(
  _previousState: SettingsActionState,
  formData: FormData,
): Promise<SettingsActionState> {
  if (!(await isLocalRequest())) {
    return {
      status: "error",
      message: "Zapis ustawień jest dostępny wyłącznie z lokalnego hosta.",
    };
  }

  const roles = formData.getAll("rateRole").map(formString);
  const amounts = formData.getAll("rateAmount").map((value) => Number(formString(value)));
  if (roles.length !== amounts.length) {
    return { status: "error", message: "Nie udało się odczytać wszystkich stawek." };
  }

  const config: WorkspaceConfig = {
    schemaVersion: "1.0",
    updatedAt: new Date().toISOString(),
    workspaceName: formString(formData.get("workspaceName")),
    currency: formString(formData.get("currency")).toUpperCase(),
    productiveHoursPerWeek: Number(formString(formData.get("productiveHoursPerWeek"))),
    defaultContingencyPercent: Number(formString(formData.get("defaultContingencyPercent"))),
    aiUsageLevel: formString(formData.get("aiUsageLevel")) as AiUsageLevel,
    rates: roles.map((role, index) => ({ role, hourlyRate: amounts[index] })),
  };

  const errors = validateWorkspaceConfig(config);
  if (errors.length > 0) {
    return { status: "error", message: "Popraw wskazane pola.", errors };
  }

  try {
    await writeWorkspaceConfig(config);
    revalidatePath("/");
    revalidatePath("/settings");
    return {
      status: "success",
      message: "Ustawienia zapisano w config/estimate-settings.json.",
    };
  } catch (error) {
    console.error("Nie udało się zapisać konfiguracji workspace.", error);
    return {
      status: "error",
      message: "Nie udało się zapisać konfiguracji. Sprawdź uprawnienia pliku i log serwera.",
    };
  }
}
