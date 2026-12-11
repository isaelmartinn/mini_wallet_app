---
name: branch
description: Create a git branch that follows the Conventional Branch 1.1.0 naming specification
allowed-tools:
  - read
  - exec
permissions:
  allow:
    - Exec(git status)
    - Exec(git branch)
    - Exec(git rev-parse)
    - Exec(git switch -c)
    - Exec(git checkout -b)
  deny:
    - Exec(git push)
    - Exec(git branch -d)
    - Exec(git branch -D)
    - Exec(git branch --delete)
    - Exec(git branch -m)
    - Exec(git branch -M)
    - Exec(git branch --move)
    - Exec(git branch -f)
    - Exec(git branch --force)
    - Exec(git switch -C)
    - Exec(git checkout -B)
    - Exec(git checkout -f)
    - Exec(git reset)
    - Exec(git config)
triggers:
  - user
  - model
---

Create a new git branch for the work the user describes, following the Conventional Branch 1.1.0 specification (https://conventionalbranch.org/). Do not push and do not commit. This skill only creates and switches to the branch.

## 1. Inspect the state

Run in parallel:
- `git status --short`
- `git rev-parse --abbrev-ref HEAD` to get the current branch
- `git branch --list` to see existing branch names

If a branch with the chosen name already exists, stop and ask the user whether to use it or pick another name. Do not reuse or overwrite it.

## 2. Choose the name

Format:

```
<type>/<description>
```

Types:
- `feature/` or `feat/`: a new feature.
- `bugfix/` or `fix/`: a bug fix.
- `hotfix/`: an urgent fix.
- `release/`: preparing a release (for example `release/v1.2.0`).
- `chore/`: non-code work such as dependencies, docs or tooling.
- AI agent prefixes, used when the branch is created by an AI coding agent: `ai/` for any agent. Use `ai/` unless the user asks for a vendor-specific prefix such as `claude/`, `codex/`, `copilot/` or `cursor/`.

Trunk branches (`main`, `master`, `develop`) never get a prefix. Do not create a branch named like a trunk branch.

If the user does not say which kind of work it is, infer the type from their description. If it is still ambiguous, ask one short question.

Description rules:
- Use only lowercase letters `a-z`, digits `0-9`, hyphens `-` between words, and dots `.` for version numbers.
- No uppercase, underscores, spaces or other special characters.
- No consecutive, leading or trailing hyphens or dots.
- Keep it short and specific, for example `add-login-page`, not `new-stuff`.
- Include the ticket number when the user gives one, in lowercase: `PROJ-123` becomes `proj-123`, for example `feature/proj-123-new-login`.

Valid examples:
- `feature/wallet-send-money`
- `feat/contacts-permission-flow`
- `fix/transfer-negative-amount`
- `chore/adopt-hexagonal-architecture` (also use `chore/` for refactors and documentation, since `refactor/` and `docs/` are not types in the spec)
- `ai/add-verify-skill`

Check the name against the rules before creating it. If it breaks a rule, fix it and show the user the corrected name.

## 3. Create the branch

Create the branch from the current HEAD and switch to it in one step:

```
git switch -c <type>/<description>
```

If `git switch` is not available, use `git checkout -b <type>/<description>`.

Uncommitted changes are carried to the new branch. That is expected. Do not stash, reset or discard them.

Do not set an upstream and do not push. Pushing is a separate step that the user must ask for.

## 4. Report

Run `git rev-parse --abbrev-ref HEAD` and `git status --short`, then report:
- The branch name that was created and that it is now checked out.
- The branch it was created from.
- Any uncommitted files that moved with it.
