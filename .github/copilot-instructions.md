# EstiMate repository instructions

## Operating model

- The Next.js application is a read-only renderer for filesystem artifacts. Never add browser-side editing, an LLM call, or an API that mutates project estimates.
- Human users place source material in `projects/<slug>/input/` and manually ask an agent to generate files in `projects/<slug>/output/`.
- Application development and project estimation are separate workflows.

## Estimation workflow

- Start an estimation run only after an explicit user request that identifies exactly one `projects/<slug>` directory. Merely discovering or reading project materials is not authorization to generate an estimate.
- Before estimating, read and follow `.agents/skills/estimate-project/SKILL.md` completely. It is the canonical workflow for every agent.
- During an estimation run, write only inside the selected project's `output/` directory. Never modify its `input/` files or application code.
- Finish by running `bun run validate:projects` and correct every validation error in the selected project.

## Application development

- Use Bun for dependency management and repository scripts.
- Before changing Next.js code, read the relevant installed documentation under `node_modules/next/dist/docs/`; this repository may use APIs newer than the model's training data.
- Preserve the read-only architecture and run the checks relevant to the change: `bun run validate:projects`, `bun run lint`, and `bun run build`.
