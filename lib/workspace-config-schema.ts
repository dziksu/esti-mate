export const AI_USAGE_LEVELS = ["minimal", "balanced", "extended"] as const;

export type AiUsageLevel = (typeof AI_USAGE_LEVELS)[number];

export type WorkspaceRate = {
  role: string;
  hourlyRate: number;
};

export type WorkspaceConfig = {
  schemaVersion: "1.0";
  updatedAt: string;
  workspaceName: string;
  currency: string;
  productiveHoursPerWeek: number;
  defaultContingencyPercent: number;
  aiUsageLevel: AiUsageLevel;
  rates: WorkspaceRate[];
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isIntegerInRange(value: unknown, minimum: number, maximum: number) {
  return typeof value === "number" && Number.isInteger(value) && value >= minimum && value <= maximum;
}

export function validateWorkspaceConfig(value: unknown): string[] {
  if (!isRecord(value)) return ["Konfiguracja musi być obiektem JSON."];

  const errors: string[] = [];
  if (value.schemaVersion !== "1.0") errors.push("schemaVersion musi mieć wartość 1.0.");
  if (typeof value.updatedAt !== "string" || Number.isNaN(Date.parse(value.updatedAt))) {
    errors.push("updatedAt musi być poprawną datą ISO 8601.");
  }
  if (typeof value.workspaceName !== "string" || value.workspaceName.trim().length < 1 || value.workspaceName.trim().length > 80) {
    errors.push("Nazwa workspace musi mieć od 1 do 80 znaków.");
  }
  if (typeof value.currency !== "string" || !/^[A-Z]{3}$/.test(value.currency)) {
    errors.push("Waluta musi być trzyliterowym kodem ISO zapisanym wielkimi literami.");
  }
  if (!isIntegerInRange(value.productiveHoursPerWeek, 1, 80)) {
    errors.push("Produktywne godziny tygodniowo muszą być liczbą całkowitą od 1 do 80.");
  }
  if (!isIntegerInRange(value.defaultContingencyPercent, 0, 50)) {
    errors.push("Domyślny bufor ryzyka musi być liczbą całkowitą od 0 do 50.");
  }
  if (typeof value.aiUsageLevel !== "string" || !AI_USAGE_LEVELS.includes(value.aiUsageLevel as AiUsageLevel)) {
    errors.push("Poziom użycia AI jest nieprawidłowy.");
  }

  if (!Array.isArray(value.rates) || value.rates.length < 1 || value.rates.length > 20) {
    errors.push("Konfiguracja musi zawierać od 1 do 20 stawek.");
    return errors;
  }

  const normalizedRoles = new Set<string>();
  value.rates.forEach((rate, index) => {
    const position = index + 1;
    if (!isRecord(rate)) {
      errors.push(`Stawka ${position} musi być obiektem.`);
      return;
    }

    if (typeof rate.role !== "string" || rate.role.trim().length < 1 || rate.role.trim().length > 80) {
      errors.push(`Nazwa roli w stawce ${position} musi mieć od 1 do 80 znaków.`);
    } else {
      const normalizedRole = rate.role.trim().toLocaleLowerCase("pl-PL");
      if (normalizedRoles.has(normalizedRole)) errors.push(`Rola „${rate.role.trim()}” występuje więcej niż raz.`);
      normalizedRoles.add(normalizedRole);
    }

    if (!isIntegerInRange(rate.hourlyRate, 1, 10_000)) {
      errors.push(`Stawka dla pozycji ${position} musi być liczbą całkowitą od 1 do 10 000.`);
    }
  });

  return errors;
}
