---
name: pr
description: Open a GitHub pull request for the current branch with a Conventional Commits title and the repository PR template
allowed-tools:
  - read
  - exec
permissions:
  allow:
    - Exec(git status)
    - Exec(git branch)
    - Exec(git rev-parse)
    - Exec(git log)
    - Exec(git diff)
    - Exec(git push -u origin)
    - Exec(gh repo view)
    - Exec(gh pr view)
    - Exec(gh pr list)
    - Exec(gh pr create)
    - Exec(git diff --name-only)
    - Exec(xcrun simctl list)
    - Exec(xcrun simctl install)
    - Exec(adb devices)
    - Exec(yarn start)
    - Exec(./gradlew installDebug)
    - Exec(xcodebuild)
    - Exec(./e2e/scripts/seed-contacts.sh)
    - Exec(yarn e2e:android)
    - Exec(yarn e2e:ios)
  deny:
    - Exec(git push --force)
    - Exec(git push -f)
    - Exec(git push --force-with-lease)
    - Exec(git push -u origin main)
    - Exec(git push -u origin master)
    - Exec(git push -u origin develop)
    - Exec(git push origin)
    - Exec(git reset)
    - Exec(git rebase)
    - Exec(git config)
    - Exec(gh pr merge)
    - Exec(gh pr close)
    - Exec(gh pr ready)
    - Exec(gh pr edit)
    - Exec(gh repo delete)
triggers:
  - user
  - model
---

Open a pull request for the current branch on GitHub. Use the template in `.github/pull_request_template.md`. Do not merge, close, or edit existing pull requests.

## 1. Check the preconditions

Run in parallel:
- `git status --short`
- `git branch --show-current`
- `gh repo view --json defaultBranchRef --jq .defaultBranchRef.name` to get the base branch
- `gh pr list --head <current-branch> --json number,url` to see whether a PR already exists

Stop and tell the user, without continuing, if any of these is true:
- The current branch is the default branch. Suggest the `/branch` skill first.
- There are uncommitted changes. Suggest the `/commit` skill first. Do not commit here.
- A PR already exists for this branch. Report its URL.
- The branch has no commits ahead of the base branch.

## 2. Read the changes

- Run `git log --oneline <base>..HEAD` to read every commit in the PR.
- Run `git diff --stat <base>...HEAD` to see which areas changed.
- Read the relevant diffs when a commit message alone does not explain the change.

## 3. Write the title

Use Conventional Commits 1.0.0, in English, with the same rules as the `commit` skill:

```
<type>[optional scope]: <description>
```

- The title describes the whole PR, not one commit. If the branch mixes unrelated work, tell the user and suggest splitting it before opening the PR.
- Use the type that best matches the net change: `feat`, `fix`, `refactor`, `perf`, `test`, `docs`, `build`, `ci`, `chore`, or `revert`.
- Use `!` and a `BREAKING CHANGE` footer in the body only if the change breaks an existing contract.
- Imperative mood, lowercase first letter, no trailing period, 72 characters or fewer.

## 4. Write the body

Fill the sections of `.github/pull_request_template.md`. Read that file first and keep its headings and order.

- **Summary:** what the PR does and why, in full sentences. Link the ticket if the branch name or commits include one.
- **Changes:** a description of the changes, grouped by bounded context or layer when relevant (domain, application, infrastructure, presentation, shared, core/di). Describe behavior, not file names.
- **Notes for reviewers:** risks, follow-ups, or areas to focus on. Write `None` if there are none.

Do not add a Test plan, Architecture, Type of change or Screenshots section. The template no longer includes them and CI covers those checks.

Do not add the "Generated with Devin" line yourself if the template already ends with it. Keep it once.

## 5. Run the E2E gate

Run this before anything is pushed. It runs the Maestro smoke flows on iOS and Android against the current branch.

1. Get the changed paths with `git diff --name-only <base>...HEAD`. If no path starts with `src/`, `android/`, `ios/` or `e2e/`, and none is `package.json` or `yarn.lock`, skip the gate and say so in the report.
2. Check the devices. The iOS simulator and the Android emulator must be booted (`xcrun simctl list devices booted`, `adb devices`). If one is missing, stop and ask the user to boot it. Never skip the gate silently.
3. Start Metro with `yarn start` if it is not running.
4. Build and install the debug app from the current branch on both platforms: `./gradlew installDebug` in `android/`, and `xcodebuild` for the simulator followed by `xcrun simctl install` on the booted simulator. A build of an older commit is not allowed.
5. Seed the contacts: `./e2e/scripts/seed-contacts.sh android` and `./e2e/scripts/seed-contacts.sh ios <udid>`.
6. Run `yarn e2e:android` and `yarn e2e:ios`. Both must exit with code 0.
7. If a flow fails, stop. Do not push and do not run `gh pr create`. Report the failed flow and the Maestro output path. Do not retry inside this skill.

## 6. Push the branch

The pull request needs the branch on the remote. Before pushing, tell the user the branch name and the target base and ask for confirmation. Push only after the user confirms:

```
git push -u origin <current-branch>
```

Never push to the default branch and never force push.

## 7. Create the pull request

Open it as ready for review unless the user asks for a draft:

```
gh pr create --base <base> --head <current-branch> --title "<title>" --body "$(cat <<'EOF'
<filled body>
EOF
)"
```

If `gh` is not authenticated, stop and ask the user to run `gh auth login`. Do not change credentials.

## 8. Report

Report the pull request URL, the title, and the base branch. If the user has not run the verify skill, remind them that checks run in the pipeline.
