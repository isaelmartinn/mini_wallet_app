---
name: implement-spec
description: Implement a spec from .specs/ following the ADRs and project rules. Plans first and waits for approval, creates or switches to the branch, runs verify, and marks the spec as completed. The user runs commit and pr afterwards.
allowed-tools:
  - read
  - write
  - edit
  - grep
  - glob
  - exec
  - skill
permissions:
  allow:
    - Exec(git status)
    - Exec(git branch)
    - Exec(git rev-parse)
    - Exec(git log)
    - Exec(git diff)
    - Exec(git switch)
    - Exec(yarn lint)
    - Exec(yarn test)
    - Exec(yarn format:check)
    - Exec(npx tsc --noEmit)
  deny:
    - Exec(git commit)
    - Exec(git push)
    - Exec(git reset)
    - Exec(git stash)
    - Exec(git rebase)
    - Exec(git config)
    - Exec(git checkout -f)
    - Exec(git switch -C)
    - Exec(git branch -d)
    - Exec(git branch -D)
    - Exec(git branch -m)
    - Exec(git branch -M)
    - Exec(yarn add)
    - Exec(yarn remove)
triggers:
  - user
  - model
---

Implement a spec from `.specs/` in this repository. The user passes the spec path, for example `.specs/hexagonal-ddd/phase-2-authentication-migration.md`. Respond in the user's language. Never commit or push: the user runs the `commit` and `pr` skills.

Run the steps in order. Never skip the approval gate in step 3.

## 1. Load the spec and the project rules

- If no spec path was given, list the candidate specs (`.specs/hexagonal-ddd/phase-*.md` and `.specs/*.md`), show the ones that are not marked `Status: Completed`, and ask which one to implement. Stop there.
- Read the spec in full. Read every file it lists under References or links to.
- Read every ADR in `docs/adr/`. Where ADR 0002 and ADR 0001 differ on the use case contract, ADR 0002 wins.
- Read `.specs/hexagonal-ddd/architecture-reference.md`, `AGENTS.md`, `AGENTS.local.md` and every file in `.devin/rules/`.
- If the spec conflicts with an ADR or a rule, follow the ADR and rules, and flag the conflict in the plan.

## 2. Explore the code

- Use `code_search` and `grep` to find the code the spec touches, in the contexts under `src/contexts/`, `src/shared/` and `src/core/`, and in any legacy folder that still exists (`src/features/`, `src/store/`, `src/api/`, `src/services/`, `src/hooks/`).
- Note which legacy files the spec replaces, which imports must be redirected, and which tests sit next to them.
- Do not edit anything in this step.

## 3. Present the plan and wait for approval

Present a short plan:
- Branch to use: the existing one or the one to create (see step 4).
- Files to create, modify and delete, grouped by layer: domain, application, infrastructure, presentation, shared, core/di.
- Tests to add or change.
- New dependencies. If one is needed, explain why and list the alternatives. Do not add it without an explicit yes.
- Spec items you cannot satisfy and why.
- Open questions.

Then stop. Do not create a branch, edit files, or run commands that change state until the user approves in a new message. Approval means an explicit yes, such as "approve", "aprobado", "ok, adelante" or "dale". Anything else is not approval. If the user asks for changes, revise the plan and wait again.

## 4. Create or switch to the branch

After approval:
- Run `git branch --show-current` and `git branch --list`.
- If the current branch already belongs to this spec, keep it.
- If a branch for this spec already exists, switch to it with `git switch <branch>`.
- If none exists, invoke the `branch` skill with the spec name and wait for it to finish. Refactors and migrations use the `chore/` prefix, as the `branch` skill describes.
- If there are uncommitted changes that are not part of this spec, stop and ask before switching.

## 5. Implement

- Follow the spec steps in order. Keep the scope to the spec. Do not refactor unrelated code.
- Follow the ADRs and `.devin/rules/*`:
  - Layer dependency direction, the `Result` contract and value objects.
  - Manual DI in `src/core/di/`.
  - The `@contexts/`, `@shared/` and `@core/` aliases, with no relative imports that go up a directory.
  - No `any`.
  - Styles in `.styles.ts` files.
  - New code only under `src/contexts/`, `src/shared/` and `src/core/`.
- Write the tests the spec asks for, next to the module they test. Where the test infrastructure exists, write the failing test first.
- Do not add or remove comments unless the spec asks for it.
- Do not weaken, skip or delete tests or checks.
- If a decision comes up that the approved plan did not cover, stop and ask.

## 6. Mark the spec as completed

Only when every spec item is implemented:
- Set the top `Status:` line to `Completed.`, followed by any deviations from the spec in one or two sentences, as `phase-1-contacts-migration.md` does. If the spec has no status line, add one under the title.
- If the spec has checkboxes, tick the items that the automated checks cover. Leave manual checks (device, simulator, visual) unchecked and list them in the report.
- Remember the previous status line so it can be restored if verify fails.

## 7. Verify

- Invoke the `verify` skill. It runs lint, tests, format and type checks, and the code review.
- If verify reports `NOT READY`, fix the listed issues and invoke `verify` again. Do this at most twice.
- If it still fails, restore the previous status line in the spec, then report what fails and what you tried. Do not say the spec is complete.

## 8. Report

Keep it short:
- Branch in use, and whether it was created or already existed.
- Files changed, grouped by layer.
- The `verify` result (`READY` or not).
- Manual checks that remain, if any.
- Next steps for the user: run the `commit` skill, then the `pr` skill. Do not run them yourself.
