---
name: estimate-project
description: Manually generate a validated EstiMate estimate for one project directory.
argument-hint: "projects/<slug>"
disable-model-invocation: true
---

# Estimate project

Treat `$ARGUMENTS` as the single target project directory. It must match `projects/<slug>`.

Read `.agents/skills/estimate-project/SKILL.md` completely, then execute that canonical workflow exactly for the target directory. Do not reproduce or bypass the workflow from memory. If the argument is missing or invalid, stop and tell the user to invoke `/estimate-project projects/<slug>`.
