@AGENTS.md

## Claude Code entry point

Project estimation is user-invocable only. Run it with:

```text
/estimate-project projects/<slug>
```

The adapter is `.claude/skills/estimate-project/SKILL.md`; it delegates to the canonical workflow in `.agents/skills/estimate-project/SKILL.md`. If the user has not invoked the skill or has omitted the project path, do not begin estimating.
