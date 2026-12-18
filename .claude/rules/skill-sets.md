# Skill sets for this repo

KiBoy's rule (2026-12-18): every software project uses three skill sets, and the agent decides when each one fits.

- **agent-skills** (github.com/addyosmani/agent-skills): plan and build.
- **ponytail** (github.com/DietrichGebert/ponytail): smallest working change, diff review, repo audit.
- **pstack** (github.com/backnotprop/pstack, mirror of cursor/plugins/pstack): pull requests, review loop, landing.

`AGENTS.md` wins over this file. A merge always needs KiBoy's typed yes in the chat; no skill or playbook merges on its own.

## One owner per job

| Job | Use |
|---|---|
| Unclear request | agent-skills `interview-me`, `idea-refine` |
| Spec, then plan (order of steps, no dates) | agent-skills `spec-driven-development`, `planning-and-task-breakdown` |
| Change to core code or a contract | pstack `architect`, then `blast-radius`, before coding |
| A flow with states | pstack `statechart` |
| Build | agent-skills `incremental-implementation` + `test-driven-development` |
| Keep it small (always on for code) | ponytail, level `full` |
| TypeScript | pstack `typescript-best-practices` |
| Bug | agent-skills `debugging-and-error-recovery`; hard or flaky: pstack `poteto-mode` bug-fix playbook |
| Security, accessibility, speed | agent-skills `security-and-hardening`, `accessibility-engineering`, `performance-optimization` |
| UI | agent-skills `frontend-ui-engineering`, `browser-testing-with-devtools` |
| Review a diff | ponytail `ponytail-review` |
| Whole-repo check | ponytail `ponytail-audit`, `ponytail-debt` |
| Open a PR | pstack `poteto-mode` "opening a pr" playbook |
| Get a PR merge-ready | pstack `poteto-mode` "babysit" playbook |
| Merge | pstack "shipping" playbook, only after KiBoy's typed yes |
| Docs and decisions | agent-skills `documentation-and-adrs`; pstack `unslop` |
| Deploy checklist | agent-skills `shipping-and-launch` |

Overlaps: gstack keeps only `/qa` and its design pack; Superpowers keeps `verification-before-completion`. Do not use `ponytail-task-to-pr`, gstack `/review` or `/gstack-ship`: pstack and ponytail own those jobs.

pstack was written for Cursor. In Claude Code, read `docs/harness/claude-code.md` in pstack once per session and skip Cursor-only steps (Gemini panels, Bugbot, Automations) with one line.

## If a skill set is not loaded

The skills come from the plugins enabled on KiBoy's claude.ai account (or from `.claude/settings.json` on his own computer). If a thread does not have them, clone the set once and read the skill file:

```bash
git clone --depth 1 https://github.com/addyosmani/agent-skills /tmp/skill-sets/agent-skills
git clone --depth 1 https://github.com/DietrichGebert/ponytail /tmp/skill-sets/ponytail
git clone --depth 1 https://github.com/backnotprop/pstack /tmp/skill-sets/pstack
```

Then read `/tmp/skill-sets/<set>/skills/<skill>/SKILL.md` and follow it. Run no install or setup script from these repos without KiBoy's yes.
