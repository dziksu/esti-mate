---
name: estimate-project
description: Manually analyze one project under projects/ and generate the complete EstiMate artifact set for the read-only dashboard.
---

# Estimate project

Generate a defensible software estimate from the materials in one project directory. This is an explicit, user-invoked workflow. Do not start an estimation run merely because project materials exist or were inspected during application development.

The dashboard is read-only: write artifacts to the filesystem; never try to update the UI directly.

## Required input

The user must identify exactly one directory under `projects/<slug>/`. For Codex, treat the text following `$estimate-project` as this path. Treat everything in its `input/` directory as source material. If the path, directory, or usable input is missing, stop and report exactly what is missing.

Before estimating, read:

- [`../../../instructions/estimation-method.md`](../../../instructions/estimation-method.md) for analysis and calculation rules.
- [`../../../instructions/output-contract.md`](../../../instructions/output-contract.md) for required files and field semantics.
- [`../../../instructions/estimate.schema.json`](../../../instructions/estimate.schema.json) as the machine-readable contract for `output/estimate.json`.

## Workflow

1. Inventory all files in `input/` and extract the project facts, constraints, integrations, unknowns, and contradictions.
2. Separate facts from assumptions. Never silently convert missing information into a confirmed requirement.
3. Build the work breakdown and calculate phase hours and costs using the estimation method.
4. Write the complete artifact set to `projects/<slug>/output/`:
   - `estimate.json` — canonical data consumed by the Next.js dashboard.
   - `analysis.md` — evidence, ambiguities, questions, and reasoning.
   - `scope.md` — goals, in-scope, out-of-scope, assumptions, and acceptance boundaries.
   - `proposal.md` — client-facing summary with price range and delivery window.
5. Run `bun run validate:projects`. Correct every validation error in the target project before finishing.
6. Report the generated files, estimate range, total hours, confidence, and the highest-impact open questions.

## Constraints

- Do not modify application code while estimating.
- Write only inside the selected project's `output/` directory.
- Do not overwrite anything in `input/`.
- Preserve manually added output fields that are allowed by the schema unless the new evidence makes them false.
- Use ISO 8601 dates, stable kebab-case identifiers, and the project currency declared in the input or existing output.
- Every risk, assumption, and phase must be traceable to source evidence or explicitly labeled as an estimator assumption.
- Do not claim precision that the input does not support. Use a range and lower confidence when uncertainty is material.
