export type Level = "low" | "medium" | "high";
export type ProjectStatus = "draft" | "review" | "ready";

export type EstimateTask = {
  id: string;
  name: string;
  role: string;
  hoursLow: number;
  hoursLikely: number;
  hoursHigh: number;
  hoursExpected: number;
  cost: number;
  source?: string;
};

export type EstimatePhase = {
  id: string;
  name: string;
  description: string;
  hoursExpected: number;
  cost: number;
  color: string;
  tasks: EstimateTask[];
};

export type Estimate = {
  schemaVersion: "1.0";
  generatedAt: string;
  generator: { name: string; model?: string; runId: string };
  project: {
    slug: string;
    name: string;
    client: string;
    currency: string;
    status: ProjectStatus;
    summary: string;
    createdAt: string;
    updatedAt: string;
  };
  sourceFiles: { path: string; kind: string; note?: string }[];
  summary: {
    totalHours: number;
    hoursLow: number;
    hoursHigh: number;
    baseCost: number;
    contingencyPercent: number;
    contingencyAmount: number;
    totalNet: number;
    priceLow: number;
    priceHigh: number;
    durationWeeksLow: number;
    durationWeeksHigh: number;
    confidence: number;
    confidenceLabel: Level;
  };
  rates: { role: string; hourlyRate: number }[];
  phases: EstimatePhase[];
  scope: {
    objectives: string[];
    inScope: string[];
    outOfScope: string[];
    deliverables: string[];
    assumptions: { id: string; text: string; impact: Level; source?: string }[];
    openQuestions: { id: string; text: string; impact: Level }[];
  };
  risks: {
    id: string;
    title: string;
    description: string;
    probability: Level;
    impact: Level;
    impactHoursLow: number;
    impactHoursHigh: number;
    mitigation: string;
    source?: string;
  }[];
  timeline: {
    note: string;
    milestones: { name: string; weekStart: number; weekEnd: number }[];
  };
  evidence: { claim: string; source: string }[];
};

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const isNumber = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value);

export function validateEstimate(value: unknown, directorySlug?: string): string[] {
  const errors: string[] = [];
  if (!isObject(value)) return ["estimate.json must contain a JSON object"];

  if (value.schemaVersion !== "1.0") errors.push("schemaVersion must equal 1.0");
  if (!isObject(value.project)) errors.push("project is required");
  if (!isObject(value.summary)) errors.push("summary is required");
  if (!Array.isArray(value.rates) || value.rates.length === 0) errors.push("rates must be a non-empty array");
  if (!Array.isArray(value.phases) || value.phases.length === 0) errors.push("phases must be a non-empty array");
  if (!isObject(value.scope)) errors.push("scope is required");
  if (!Array.isArray(value.risks)) errors.push("risks must be an array");
  if (!isObject(value.timeline)) errors.push("timeline is required");
  if (!Array.isArray(value.evidence)) errors.push("evidence must be an array");
  if (errors.length > 0) return errors;

  const estimate = value as unknown as Estimate;
  if (directorySlug && estimate.project.slug !== directorySlug) {
    errors.push(`project.slug must equal directory name '${directorySlug}'`);
  }
  if (!/^[A-Z]{3}$/.test(estimate.project.currency)) errors.push("project.currency must be a three-letter ISO code");
  if (!["draft", "review", "ready"].includes(estimate.project.status)) errors.push("project.status is invalid");

  const rateByRole = new Map(estimate.rates.map((rate) => [rate.role, rate.hourlyRate]));
  let totalHours = 0;
  let baseCost = 0;

  for (const phase of estimate.phases) {
    if (!Array.isArray(phase.tasks) || phase.tasks.length === 0) {
      errors.push(`phase '${phase.id}' must contain tasks`);
      continue;
    }
    let phaseHours = 0;
    let phaseCost = 0;
    for (const task of phase.tasks) {
      const expected = Math.round((task.hoursLow + 4 * task.hoursLikely + task.hoursHigh) / 6);
      if (task.hoursExpected !== expected) {
        errors.push(`task '${task.id}' hoursExpected must equal PERT result ${expected}`);
      }
      const rate = rateByRole.get(task.role);
      if (!isNumber(rate)) {
        errors.push(`task '${task.id}' references missing rate '${task.role}'`);
      } else if (task.cost !== task.hoursExpected * rate) {
        errors.push(`task '${task.id}' cost must equal hoursExpected × hourly rate`);
      }
      phaseHours += task.hoursExpected;
      phaseCost += task.cost;
    }
    if (phase.hoursExpected !== phaseHours) errors.push(`phase '${phase.id}' hours do not reconcile`);
    if (phase.cost !== phaseCost) errors.push(`phase '${phase.id}' cost does not reconcile`);
    totalHours += phase.hoursExpected;
    baseCost += phase.cost;
  }

  if (estimate.summary.totalHours !== totalHours) errors.push("summary.totalHours does not reconcile with phases");
  if (estimate.summary.baseCost !== baseCost) errors.push("summary.baseCost does not reconcile with phases");
  const contingency = Math.round(baseCost * (estimate.summary.contingencyPercent / 100));
  if (estimate.summary.contingencyAmount !== contingency) errors.push("summary.contingencyAmount is incorrect");
  if (estimate.summary.totalNet !== baseCost + contingency) errors.push("summary.totalNet is incorrect");

  const expectedLabel = estimate.summary.confidence >= 80 ? "high" : estimate.summary.confidence >= 60 ? "medium" : "low";
  if (estimate.summary.confidenceLabel !== expectedLabel) errors.push(`summary.confidenceLabel must equal '${expectedLabel}'`);
  if (estimate.summary.priceLow > estimate.summary.totalNet || estimate.summary.priceHigh < estimate.summary.totalNet) {
    errors.push("summary.totalNet must fall inside the published price range");
  }

  return errors;
}

export const formatMoney = (amount: number, currency: string) =>
  new Intl.NumberFormat("pl-PL", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);

export const formatDate = (date: string) =>
  new Intl.DateTimeFormat("pl-PL", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(date));

