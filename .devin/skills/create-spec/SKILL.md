---
name: create-spec
description: Create a spec in .specs/ that follows the structure of the existing specs (status line, goal, references, plan, verification, acceptance criteria, open questions). Writes the spec only. It does not implement it.
allowed-tools:
  - read
  - write
  - edit
  - grep
  - glob
  - exec
permissions:
  allow:
    - Exec(git status)
    - Exec(git log)
    - Exec(git diff)
    - Exec(date)
    - Exec(yarn lint)
    - Exec(yarn test)
    - Exec(yarn format:check)
    - Exec(npx tsc --noEmit)
  deny:
    - Write(src/**)
    - Write(e2e/**)
    - Exec(git commit)
    - Exec(git push)
    - Exec(yarn add)
    - Exec(yarn remove)
triggers:
  - user
  - model
---

Create a spec in `.specs/` for the work the user describes. Respond in the user's language. The spec itself is written in English, because technical docs are in English (`.devin/rules/code-style.md`). Write only the spec file, and the index row if the target folder has an index. Do not implement the spec, create a branch, or commit. Implementation goes through the `implement-spec` skill.

## 1. Understand the request

- You need four things: the goal (what changes and why), the scope (in and out), the target folder, and any decision that changes the design.
- Use what the user already gave. Ask only for what is missing, with `ask_user_question`. Ask at most four questions per round, with two to four options each.
- Pick the folder by topic. List the subfolders of `.specs/` and read the existing specs in them. Do not put new specs in `.specs/app-development/`: those are historical records.
- If no existing folder fits, ask before creating one.

## 2. Read the references

- Read `AGENTS.md`, `AGENTS.local.md` and every file in `.devin/rules/`.
- Read the ADRs in `docs/adr/` when the work touches layers, use cases, ports or the context structure.
- Read the two or three newest specs in the target folder and match their structure and status wording. The closest models are `.specs/hexagonal-ddd/phase-1-contacts-migration.md` (plan and steps) and `.specs/testing/integration-tests.md` (scope, decisions and acceptance criteria).
- Find the code the spec touches with `grep` and `glob` under `src/contexts/`, `src/shared/` and `src/core/`. If the work replaces legacy code, name the legacy files (`src/features/`, `src/store/`, `src/api/`, `src/services/`, `src/hooks/`) as the source to migrate or remove.
- Do not use other specs as the source for an API or an architecture. Cite the code and the ADRs instead (`AGENTS.md`).

## 3. Write the spec

File: `.specs/<folder>/<kebab-case-name>.md`. Check that it does not exist yet. Get today's date with `date +%F` for the status line.

Use this structure. Drop a section only when it does not apply, but keep the status line, the goal, the references, the plan, the verification and the acceptance criteria.

```markdown
# <Title in sentence case>

Status: Proposed. Not approved yet.

Goal: <one or two sentences: what changes and why>.

## References

- `.devin/rules/<rule>.md` (<why it applies>)
- `docs/adr/0001-hexagonal-ddd-architecture.md` (<only when architectural>)
- `<path of code the spec touches>`

## Scope

**In scope:**
- ...

**Out of scope:**
- ...

## Target behavior

<What the user or the system does after the change. Describe behavior, not file names. Include only when the behavior is not obvious from the plan.>

## Plan

### 1) <Step name>

- `<path>` (create, modify or delete, and layer): what changes and why.
- Tests: `<path>.test.ts(x)` next to the module, with the behavior it asserts.

### 2) <Step name>

...

## Verification

- `yarn lint`
- `yarn test`
- `yarn format:check`
- `npx tsc --noEmit`

Manual checks:
- [ ] <check on a device, simulator or screen>

## Acceptance criteria

- [ ] <one observable result per item>

## Risks

- **<Risk>.** <Mitigation>.

## Open questions

1. <Question>. Options: <A> or <B>. Recommended: <A>, because <reason>.
```

Content rules:
- Each step names its files, marks each as create, modify or delete, and names the layer: domain, application, infrastructure, presentation, shared or core/di. Respect `.devin/rules/hexagonal-architecture.md`.
- Each step that changes behavior names the test that proves it, next to the module. When the test infrastructure exists, say that the failing test comes first (`.devin/rules/testing.md`).
- Acceptance criteria are checkboxes, one observable result each. `implement-spec` ticks them, so write them to be checkable.
- Name every new dependency in the open questions. Do not choose one silently: the project asks first (`.devin/rules/dependencies.md`).
- Do not write new code under the legacy folders.
- Code snippets are limited to interfaces and signatures. Use the `@contexts/`, `@shared/` and `@core/` aliases, no `any`, and no relative imports that go up more than one directory.
- Do not invent facts. If a file or behavior does not exist yet, say so and mark it as new.
- Do not add emojis.
- Keep it short. Prefer a few precise steps to a long narrative.
- If the target folder has an index (for example `.specs/testing/README.md`), add or update the row in the same change.

## 4. Self-check

Before reporting, check each item and fix what fails:
- Every path in References and Plan exists, or is marked as new. Check with `glob` or `grep`.
- Every step names its files and its layer, and no new file goes in a legacy folder.
- The verification section lists the four commands from `AGENTS.md`.
- The acceptance criteria are checkboxes.
- Open questions are listed, not guessed.
- `git status --short` shows only the spec file (and the index file, if any) as changed.

## 5. Report

Keep it short:
- The path of the spec and its status.
- The number of plan steps and the main outcome.
- The open questions that block approval.
- Next step: the user reviews the spec. If the user approves it in this session, change the status line to `Status: Approved on <date>. Implementation not started.` Then the user runs `implement-spec` with the path.

Do not run `verify` for a spec-only change (`.devin/rules/verification.md`). Do not commit. The user runs the `commit` skill.
