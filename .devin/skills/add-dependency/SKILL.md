---
name: add-dependency
description: Add an npm dependency to the project following the dependency rules. Checks that the project does not already solve the need, asks the user before installing, requires an exact version published at least 7 days ago, and keeps yarn.lock in sync.
allowed-tools:
  - read
  - grep
  - glob
  - exec
  - edit
  - ask_user_question
  - skill
permissions:
  allow:
    - Exec(yarn info)
    - Exec(yarn list)
    - Exec(yarn why)
    - Exec(yarn lint)
    - Exec(yarn test)
    - Exec(yarn typecheck)
    - Exec(yarn format:check)
    - Exec(git status)
    - Exec(git diff)
    - Exec(git log)
  deny:
    - Exec(git commit)
    - Exec(git push)
    - Exec(git reset)
    - Exec(git checkout)
triggers:
  - user
  - model
---

Adding a dependency is a decision for the user. Follow these steps in order, and do not run `yarn add` until the user approves.

## 1. Check the need

- Search `package.json` and `src/` for a library or a native API that already solves the problem. Examples in this project: `lucide-react-native` for icons, `@react-native-async-storage/async-storage` for storage, `react-native-reanimated` for animation, React Native core APIs such as `PermissionsAndroid` and `Linking`.
- If the problem is small, writing it in the project may be better than a new package. Say so.

## 2. Ask the user before installing

Use `ask_user_question` with:

- why the dependency is needed and which feature needs it
- at least two alternatives, one of them "no dependency, write it in the project"
- the cost: native code (requires a native rebuild and `pod install`), bundle size, maintenance and license

Stop until the user answers. If the answer is no, stop and report.

## 3. Choose the version

- Use the newest version published at least 7 days before today. Check the publish dates with `yarn info <package> time` and pick the newest version that is old enough.
- Never choose `latest` or a range. The result must be an exact version.

## 4. Install

- Run `yarn add --exact <package>@<version>`. For a dev dependency, add `--dev`. Use Yarn only. Do not use npm or pnpm.
- The project has no DI library and no new package is needed for code that already exists. Do not add a library for a helper function.

## 5. Verify the change

- `package.json` contains the exact version with no `^`, `~`, `*`, `latest` or `>=`. Check with `git diff -- package.json`.
- `yarn.lock` changes in the same change. Check with `git diff --stat -- yarn.lock`.
- For a native library: run `cd ios && pod install && cd ..` and report that the Android and iOS apps must be rebuilt.
- Run `yarn lint`, `yarn test`, `yarn typecheck` and `yarn format:check`.
- Invoke the `verify` skill before saying the work is complete.

## 6. Report

Give the name, the exact version, its publish date, the reason, the alternatives you proposed, the files changed and the result of each check. Do not commit.
