# EstiMate repository instructions

## Operating model

- EstiMate is becoming bidirectional one capability at a time. The current browser-writable surface is `/settings`, which may update only `config/estimate-settings.json` through its validated Server Action.
- Do not add broad filesystem mutation APIs or browser-triggered LLM calls. Generated project estimates remain agent-managed snapshots until a dedicated editing workflow is implemented.
- Human users place source material in `projects/<slug>/input/` and manually ask an agent to generate files in `projects/<slug>/output/`.
- Application development and project estimation are separate workflows.

## Estimation workflow

- Start an estimation run only after an explicit user request that identifies exactly one `projects/<slug>` directory. Merely discovering or reading project materials is not authorization to generate an estimate.
- Before estimating, read and follow `.agents/skills/estimate-project/SKILL.md` completely. It is the canonical workflow for every agent.
- Use `config/estimate-settings.json` as the workspace source for rates, defaults, and AI usage level, subject to explicit project-input overrides.
- During an estimation run, write only inside the selected project's `output/` directory. Never modify its `input/` files or application code.
- Finish by running `bun run validate:projects` and correct every validation error in the selected project.

## Application development

- Use Bun for dependency management and repository scripts.
- Before changing Next.js code, read the relevant installed documentation under `node_modules/next/dist/docs/`; this repository may use APIs newer than the model's training data.
- Keep every new write path narrow and server-validated. Run the checks relevant to the change: `bun run validate:config`, `bun run validate:projects`, `bun test`, `bun run lint`, and `bun run build`.
