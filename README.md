# EstiMate

EstiMate is a file-based workspace for configuring, producing, and reviewing software project estimates with a manually invoked LLM coding agent.

The Next.js application renders estimation artifacts from disk and provides a local settings page that persists rates, schedule defaults, contingency, and AI usage level to `config/estimate-settings.json`. A human still controls when an agent reads project materials and generates a new estimate; the browser does not call an LLM.

## Features

- A dashboard for project scope, effort, cost, schedule, assumptions, risks, and open questions.
- Editable workspace settings shared by the UI and every supported estimation agent.
- A versioned estimation method and JSON Schema shared by every supported agent.
- Manual estimation workflows for Codex, Claude Code, and GitHub Copilot.
- Filesystem-based inputs and outputs that are easy to inspect, review, and archive.
- Deterministic validation of every generated `estimate.json` file.
- A complete example project under [`projects/finflow-mobile`](./projects/finflow-mobile).

## Technology

- [Next.js](https://nextjs.org/) 16 with the App Router and Server Components
- [React](https://react.dev/) 19
- [Tailwind CSS](https://tailwindcss.com/) 4
- [Bun](https://bun.sh/) 1.3
- TypeScript 5

## Requirements

- Bun 1.3.11 or a compatible newer release
- A supported coding agent if you want to generate estimates

No environment variables or external services are required to run the dashboard.

## Quick start

Install dependencies:

```bash
bun install
```

Validate the workspace configuration and included project, then start the development server:

```bash
bun run validate:config
bun run validate:projects
bun dev
```

Open [http://localhost:3030](http://localhost:3030).

Use **Ustawienia** to edit rates and estimation defaults. The local Bun/Next.js process writes changes atomically to [`config/estimate-settings.json`](./config/estimate-settings.json).

## Generate an estimate

### 1. Add project materials

Create a kebab-case project directory and place all source material in its `input/` folder:

```text
projects/acme-platform/
└── input/
    ├── brief.md
    ├── requirements.pdf
    └── api-notes.md
```

Do not place generated files in `input/`. The agent treats this directory as immutable source evidence.

### 2. Invoke an agent manually

| Agent | Invocation |
| --- | --- |
| Codex | `$estimate-project projects/acme-platform` |
| Claude Code | `/estimate-project projects/acme-platform` |
| GitHub Copilot in VS Code or CLI | `/estimate-project projects/acme-platform` |
| Copilot cloud agent | `Estimate projects/acme-platform using the estimate-project skill.` |

Copilot users can alternatively select the [EstiMate custom agent](./.github/agents/estimate-project.agent.md) and provide `projects/acme-platform` as the target.

Estimation never starts merely because an agent discovers a project directory. The user must explicitly select a target and invoke the workflow.

### 3. Review the generated artifacts

The agent reads every usable file in `input/`, loads the current workspace settings, applies the canonical estimation method, and writes exactly these artifacts:

```text
projects/acme-platform/
├── input/
│   └── ...
└── output/
    ├── estimate.json
    ├── analysis.md
    ├── scope.md
    └── proposal.md
```

- `estimate.json` is the canonical structured record consumed by the dashboard.
- `analysis.md` documents evidence, ambiguities, assumptions, and reasoning.
- `scope.md` defines delivery boundaries and acceptance assumptions.
- `proposal.md` provides a client-facing summary, price range, and delivery window.

### 4. Validate and view the result

```bash
bun run validate:projects
bun dev
```

The validator checks every project under `projects/` against the JSON Schema and verifies important numerical reconciliations.

## Persistence model

The repository separates two responsibilities:

1. The `/settings` page may update only `config/estimate-settings.json` through a validated Server Action. These values become defaults for future estimation runs.
2. The manually invoked coding agent may read the configuration and `projects/<slug>/input/`, then write only to the matching `projects/<slug>/output/` directory.
3. Generated estimates are snapshots. Editing workspace settings does not retroactively recalculate existing project output.
4. The browser does not invoke an LLM; generating or refreshing an estimate remains an explicit agent command.

Application development and estimation are also separate workflows. An estimation run must not modify application code, and an application change must not regenerate project estimates unless explicitly requested.

## Agent configuration

All supported agents ultimately follow the same canonical procedure:

- [`.agents/skills/estimate-project/SKILL.md`](./.agents/skills/estimate-project/SKILL.md) contains the shared workflow.
- [`AGENTS.md`](./AGENTS.md) supplies repository-level instructions for Codex and compatible agents.
- [`CLAUDE.md`](./CLAUDE.md) and [`.claude/skills/estimate-project/SKILL.md`](./.claude/skills/estimate-project/SKILL.md) provide the Claude Code entry point.
- [`.github/copilot-instructions.md`](./.github/copilot-instructions.md) and [`.github/agents/estimate-project.agent.md`](./.github/agents/estimate-project.agent.md) configure GitHub Copilot.

The Codex and Claude skills disable implicit invocation. The Copilot custom agent is user-invocable and cannot be selected automatically as a subagent.

## Estimation contracts

The estimation source of truth consists of the editable [`config/estimate-settings.json`](./config/estimate-settings.json) and the versioned contracts in [`instructions/`](./instructions):

- [`estimation-method.md`](./instructions/estimation-method.md) defines evidence handling, uncertainty, hours, cost, contingency, confidence, and scheduling rules.
- [`output-contract.md`](./instructions/output-contract.md) describes the generated artifact set and field semantics.
- [`estimate.schema.json`](./instructions/estimate.schema.json) is the machine-readable contract for `estimate.json`.

Generated Markdown may explain the estimate in more detail, but it must never contradict `estimate.json`.

## Project structure

```text
.
├── .agents/                 # Canonical agent skill
├── .claude/                 # Claude Code adapter
├── .github/                 # GitHub Copilot instructions and agent
├── app/                     # Next.js routes and UI components
├── config/                  # Editable workspace estimation defaults
├── instructions/            # Estimation method and output contracts
├── lib/                     # Project loading, types, and reconciliation
├── projects/                # Per-project input and generated output
├── scripts/                 # Deterministic project validation
├── AGENTS.md
├── CLAUDE.md
└── package.json
```

## Available scripts

| Command | Purpose |
| --- | --- |
| `bun dev` | Start the local Next.js development server |
| `bun run validate:config` | Validate the persisted workspace configuration |
| `bun run validate:projects` | Validate all generated project artifacts |
| `bun test` | Run Bun unit tests |
| `bun run lint` | Run ESLint |
| `bun run build` | Create a production build |
| `bun start` | Start the production server after a build |
| `bun run check` | Validate config/projects, run tests, lint, and production build |

`next build` uses Turbopack by default. In a constrained environment where Turbopack cannot bind its internal process port, run:

```bash
bun run build -- --webpack
```

## Changing estimation rules

When changing the estimation model, update the related pieces together:

1. The documents in `instructions/`.
2. The JSON Schema.
3. Validation logic in [`scripts/validate-projects.ts`](./scripts/validate-projects.ts).
4. TypeScript types and reconciliation logic.
5. The sample project output.
6. Any affected dashboard presentation.

Run `bun run check` after completing the change.

## Data handling

Project inputs and generated proposals may contain confidential client information. Review what is stored under `projects/` before committing the repository or publishing it remotely. EstiMate does not transmit these files by itself; the manually selected coding agent operates according to its own runtime, permissions, and data policy.

Settings writes are intentionally restricted to requests served from `localhost`, `127.0.0.1`, or `::1`. Add authentication, authorization, CSRF review, and deployment-specific storage before exposing the application on a network.

## License

EstiMate is available under the [MIT License](./LICENSE).
