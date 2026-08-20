# EstiMate output contract

An estimate run writes files only inside `projects/<slug>/output/`. The dashboard never calls an LLM and never mutates these artifacts.

## Required artifacts

### `estimate.json`

Canonical machine-readable source for the dashboard. It must validate against [`estimate.schema.json`](./estimate.schema.json).

Important semantics:

- `schemaVersion` changes only when the contract changes.
- `project.slug` must equal the containing directory name.
- `generatedAt` and project dates use ISO 8601.
- `status` describes review state, not agent execution state.
- every source file path is relative to the project directory.
- `summary.baseCost`, `contingencyAmount`, and `totalNet` must reconcile.
- `summary.totalHours` equals the sum of `phases[].hoursExpected`.
- phase and task IDs are stable kebab-case values so later agent runs can preserve review history.
- `evidence` contains short paraphrases and source references, never large copied passages.
- Markdown artifacts may elaborate on the JSON but must not contradict it.

### `analysis.md`

Internal estimation record. Include the source inventory, extracted facts, contradictions, decisions, calculation notes, evidence mapping, and questions that would materially change the estimate.

### `scope.md`

Reviewable scope document. Include business goals, users, in-scope capabilities, exclusions, deliverables, assumptions, dependencies, and acceptance boundaries.

### `proposal.md`

Client-facing draft. Include an executive summary, deliverables, delivery window, price range, payment assumptions if supplied, validity period, exclusions, and next steps. Do not expose chain-of-thought or internal model reasoning.

## Lifecycle

1. A human puts source materials in `input/`.
2. A human invokes the agent with `$estimate-project projects/<slug>` or the equivalent natural-language request.
3. The agent reads the input and these instructions, writes all four artifacts, and runs validation.
4. Next.js discovers `output/estimate.json` on the server and renders the generated estimate as a snapshot.
5. A reviewer updates source materials or instructions and runs the agent again to produce a new version.

The app should show invalid projects as diagnostics rather than silently ignoring them.
