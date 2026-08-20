import { describe, expect, test } from "bun:test";
import { validateWorkspaceConfig, type WorkspaceConfig } from "./workspace-config-schema";

const validConfig: WorkspaceConfig = {
  schemaVersion: "1.0",
  updatedAt: "2026-08-20T10:51:08.000Z",
  workspaceName: "Orbit Studio",
  currency: "PLN",
  productiveHoursPerWeek: 32,
  defaultContingencyPercent: 12,
  aiUsageLevel: "balanced",
  rates: [
    { role: "Frontend Developer", hourlyRate: 220 },
    { role: "QA Engineer", hourlyRate: 180 },
  ],
};

describe("validateWorkspaceConfig", () => {
  test("akceptuje kompletną konfigurację", () => {
    expect(validateWorkspaceConfig(validConfig)).toEqual([]);
  });

  test("odrzuca niebezpieczne wartości i zduplikowane role", () => {
    const errors = validateWorkspaceConfig({
      ...validConfig,
      currency: "pln",
      productiveHoursPerWeek: 0,
      defaultContingencyPercent: 51,
      aiUsageLevel: "autonomous",
      rates: [
        { role: "QA Engineer", hourlyRate: 0 },
        { role: " qa engineer ", hourlyRate: 20_000 },
      ],
    });

    expect(errors.length).toBeGreaterThanOrEqual(6);
  });
});
