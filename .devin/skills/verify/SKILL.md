---
name: verify
description: Run lint, tests, format and type checks, then a code review of the session changes, and report the results
allowed-tools:
  - read
  - grep
  - glob
  - exec
  - edit
permissions:
  allow:
    - Exec(yarn lint)
    - Exec(yarn test)
    - Exec(yarn format:check)
    - Exec(npx tsc --noEmit)
    - Exec(git status)
    - Exec(git diff)
    - Exec(git log)
    - Exec(git show)
  deny:
    - Exec(git commit)
    - Exec(git push)
    - Exec(git reset)
    - Exec(git checkout)
    - Exec(yarn add)
    - Exec(yarn remove)
triggers:
  - user
  - model
---

Verify the current state of the project and report the results. Fix every SUGGESTION from the code review automatically, without asking the user. Do not fix BLOCKER or WARNING items unless the user asks; report them with their file and line.

1. Find the changes:
   - Run `git status --short` and `git diff --stat`.
   - If there are no changes under `src/`, `docs/`, `.devin/` or `.specs/`, say so and stop after step 2.

2. Run the checks in this order and record the result of each one:
   - `yarn lint`
   - `yarn test`
   - `yarn format:check`
   - `npx tsc --noEmit` (only if `.ts` or `.tsx` files changed)

   Do not stop at the first failure; run every check and report all of them.

3. Review the changes with the `code-reviewer` subagent. Run it automatically on every verify run, without asking the user first. Give it the list of changed files and ask it for its verdict and findings. Do not review the code yourself in addition to the subagent. Then fix each SUGGESTION automatically, and run the checks of step 2 again.

4. Report a summary in this format:
   - **Checks:** one line per check with `PASS` or `FAIL`. For each failure, show the first relevant error lines.
   - **Review:** the verdict from `code-reviewer` (`APPROVE`, `APPROVE WITH WARNINGS` or `CHANGES REQUESTED`) and each BLOCKER and WARNING with its file and line, and the SUGGESTION items that were fixed.
   - **Overall:** `READY` only if every check passes and the review has no BLOCKER. Otherwise `NOT READY` with the list of what must be fixed.

If a command is not available or cannot run, mark that check as `NOT RUN` and include the command the user should run.
