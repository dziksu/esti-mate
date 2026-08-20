<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## EstiMate operating model

EstiMate is moving incrementally from a renderer to a bidirectional local workspace. Browser writes must be introduced as small, validated capabilities with fixed filesystem targets. The current writable surface is `/settings`, which may update only `config/estimate-settings.json` through its Server Action. Do not add broad filesystem mutation endpoints or call an LLM from the browser.

Project estimation remains an explicit, user-invoked workflow. For Codex, start it only when the user invokes `$estimate-project projects/<slug>`. The project skill at `.agents/skills/estimate-project/SKILL.md` is the canonical workflow shared by all supported agents. The agent reads `config/estimate-settings.json`, writes artifacts only to the selected project's `output/` directory, and validates them with `bun run validate:projects`.

Human users place source documents in `projects/<slug>/input/` and invoke the agent manually. Never start estimation just because a project directory exists. Application development and project estimation are separate workflows: never modify app code as part of an estimation run.
