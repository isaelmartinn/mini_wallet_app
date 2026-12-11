---
name: commit
description: Create git commits that follow the Conventional Commits 1.0.0 specification
allowed-tools:
  - read
  - exec
permissions:
  allow:
    - Exec(git status)
    - Exec(git diff)
    - Exec(git log)
    - Exec(git add)
    - Exec(git commit)
  deny:
    - Exec(git push)
    - Exec(git reset)
    - Exec(git rebase)
    - Exec(git checkout)
    - Exec(git restore)
    - Exec(git stash)
    - Exec(git config)
    - Exec(git commit --amend)
    - Exec(git commit --no-verify)
    - Exec(git commit -a)
    - Exec(git commit --all)
    - Exec(git add -A)
    - Exec(git add --all)
    - Exec(git add .)
triggers:
  - user
  - model
---

Create one or more git commits for the current changes, using the Conventional Commits 1.0.0 format. Do not push.

## 1. Inspect the state

Run in parallel:
- `git status --short`
- `git diff` and `git diff --staged`
- `git log --oneline -10` to match the existing style

If there are no changes, say so and stop.

## 2. Decide the grouping

- Group changes by intent. If the changes mix unrelated concerns (for example a feature and a formatting fix), propose separate commits and stage each group separately.
- Never stage `yarn.lock` or untracked files unless the user asked for them. Mention them instead.
- Never stage files that look like secrets (`.env*`, keys, tokens, credentials). Stop and ask the user if one is in the changes.
- Stage files by explicit path with `git add <paths>`. Do not use `git add -A` or `git add .`.

## 3. Write the message

Format:

```
<type>[optional scope]: <description>

[optional body]

[optional footer(s)]
```

Types:
- `feat`: a new feature visible to the user or to a consumer of the code.
- `fix`: a bug fix.
- `docs`: documentation only (including ADRs and rules).
- `style`: formatting, whitespace, semicolons; no logic change.
- `refactor`: code change that neither fixes a bug nor adds a feature.
- `perf`: performance improvement.
- `test`: adding or correcting tests only.
- `build`: build system or dependencies (`package.json`, `yarn.lock`, Metro, Babel).
- `ci`: CI configuration.
- `chore`: maintenance that does not fit above (for example `.gitignore`, tooling config).
- `revert`: reverts a previous commit; reference its hash in the body.

Scope: optional, a noun in parentheses that names the area, for example `contacts`, `wallet`, `auth`, `transactions`, `shared`, `di`, `ui`, `adr`, `rules`, `skills`. Use lowercase. Prefer a scope when the change is in one bounded context.

Rules for the description:
- Imperative mood, present tense: "add", "fix", "move" (not "added", "fixes").
- Lowercase first letter, no trailing period.
- Keep the whole subject line at 72 characters or fewer.
- Write in English.

Body (optional, but include it when the "why" is not obvious):
- Explain why the change was needed and what changed in behavior. Do not list files.
- Wrap lines at about 72 characters.
- Write in English, full sentences.

Breaking changes:
- Add `!` after the type or scope (`feat(wallet)!: ...`) and a `BREAKING CHANGE: <description>` footer.

Footers:
- `Refs: <issue>` or `Closes: <issue>` when there is an issue number.
- Always end the message with the trailer lines below, separated by a blank line.

```
Generated with [Devin](https://devin.ai)

Co-Authored-By: Devin <158243242+devin-ai-integration[bot]@users.noreply.github.com>
```

Examples of good subjects:
- `feat(contacts): request permission through use case`
- `fix(wallet): reject negative transfer amounts`
- `refactor(auth): move session persistence to infrastructure adapter`
- `docs(adr): add ADR 0001 for hexagonal architecture`
- `chore(rules): add devin rules and verify skill`

## 4. Commit

Use a heredoc so the message keeps its formatting:

```
git commit -m "$(cat <<'EOF'
<type>(<scope>): <description>

<body>

Generated with [Devin](https://devin.ai)

Co-Authored-By: Devin <158243242+devin-ai-integration[bot]@users.noreply.github.com>
EOF
)"
```

If the commit fails because a pre-commit hook changed files, stage those files by explicit path and create a new commit. Do not amend and do not use `--no-verify`.

If the commit fails because no git identity is set, stop and ask the user which identity to use. Do not change git config.

## 5. Report

After committing, run `git log --oneline -1` and `git status --short`, then report the commit hash, the subject, and any files that were left unstaged on purpose.
