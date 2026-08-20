# EstiMate estimation method

This document defines how an agent turns raw client materials into a defensible software estimate. The goal is an auditable decision aid, not artificial precision.

Write narrative fields and Markdown artifacts in the language requested by the user. If no language is requested, use the language of the primary brief consistently.

## 0. Load workspace configuration

Read `config/estimate-settings.json` before analyzing the project. It is the current workspace source for default currency, rates, contingency, productive hours per week, and AI usage level. Values declared explicitly in the selected project's input take precedence. Existing output is a historical snapshot, not the workspace default.

Apply `aiUsageLevel` as follows:

- `minimal` — organize supplied facts, derive only necessary technical consequences, and calculate the estimate. Do not extrapolate missing product scope; expose it as questions and reduce confidence.
- `balanced` — use conservative, low-risk estimator assumptions where they make the estimate actionable. Label every such assumption and keep material product decisions open.
- `extended` — additionally explore reasonable implementation variants and recommend a complete delivery approach. Keep alternatives separate from confirmed scope and label every assumption; never fabricate facts or requirements.

The AI level changes analytical latitude, not the evidence standard. In every mode, source facts, derived consequences, assumptions, and unknowns must remain distinguishable.

## 1. Establish the evidence base

Inventory every file in `projects/<slug>/input/`. Record each filename in `sourceFiles` and classify statements as:

- **Fact** — stated directly in the source material.
- **Derived** — a necessary technical consequence of a fact.
- **Assumption** — a reasonable placeholder that must be confirmed.
- **Unknown** — missing information that can materially change effort or price.

When sources conflict, keep both claims in `analysis.md`, add an open question, and estimate the more conservative interpretation until resolved.

## 2. Model the scope

Describe the business objective and users before listing features. Split the work into explicit inclusions, exclusions, deliverables, assumptions, and open questions. Avoid vague buckets such as “backend work”; name the observable capability or deliverable.

Create a work breakdown whose tasks are normally 4–40 hours. A larger task should be decomposed. Include work that is frequently forgotten when it is relevant:

- discovery and technical design;
- UX/UI states, responsive variants, and accessibility;
- authentication, authorization, data migration, integrations, and error handling;
- testing, observability, environments, deployment, and handover;
- project coordination and reviews.

Do not add speculative features merely because they are common in similar products.

## 3. Estimate effort

For each task provide three estimates:

- `hoursLow` — favorable case with assumptions holding;
- `hoursLikely` — the most realistic implementation case;
- `hoursHigh` — plausible adverse case without a fundamental scope change.

Calculate expected effort with PERT:

`hoursExpected = round((hoursLow + 4 × hoursLikely + hoursHigh) / 6)`

Phase hours are the sum of their tasks. Project hours are the sum of phases. Rounding may introduce at most a one-hour difference per task; the final JSON totals must still reconcile exactly.

## 4. Calculate cost

Assign a role and hourly rate to every task. Use rates declared in the project input; otherwise use the matching role in `config/estimate-settings.json`. If a required role is absent from both, an existing project output may supply the rate only when you record that reuse as an assumption. Never invent an exchange rate. When the project input selects a currency different from the workspace configuration, it must also provide rates in that currency.

Calculate task and phase costs from expected hours. `baseCost` is the reconciled sum before contingency. Use a contingency declared in the project input or fall back to `defaultContingencyPercent` from the workspace configuration. Add it once at project level; do not hide additional buffers inside task hours. Calculate:

`totalNet = round(baseCost × (1 + contingencyPercent / 100))`

The published range must cover the low/high task scenarios and contingency. Explain exceptional contingency above 25% in `analysis.md`.

## 5. Estimate schedule

Schedule is not total hours divided by forty. Account for dependencies, role availability, reviews, and handoffs. Unless the input states otherwise, use `productiveHoursPerWeek` from the workspace configuration for each full-time person and record team composition as an assumption. Express delivery as a week range and provide milestones.

## 6. Score confidence

Start at 90 and deduct:

- 10 for an unconfirmed critical integration;
- 8 for unclear acceptance criteria in a major feature;
- 8 for unknown data migration volume or quality;
- 5 for each unresolved high-impact product decision;
- 3 for each material estimator assumption beyond the first three.

Add at most 5 when the input includes testable acceptance criteria, wireframes, and verified API documentation. Clamp the score to 25–95.

Use the label:

- `high` for 80–95;
- `medium` for 60–79;
- `low` for 25–59.

Do not raise confidence merely to make the proposal look stronger.

## 7. Review gates

Before writing final artifacts, verify:

- every total reconciles from task → phase → project;
- costs use declared rates and one currency;
- scope exclusions and assumptions are explicit;
- high-probability or high-impact risks have mitigations;
- open questions are ordered by estimate impact;
- the client-facing proposal states a range, validity, and the conditions that can change it;
- `bun run validate:projects` succeeds.
