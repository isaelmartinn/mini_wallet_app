# CI pipeline with quality gates and test levels

Status: Completed. Deviations: `tsconfig.json` `include` also lists `types/**/*.ts` so ESLint can parse the metro shim. The `branch` skill no longer uses the `ai/` prefix, as requested. Manual checks remain open, and the Maestro pinning criterion no longer applies because E2E is not in CI.

Goal: add GitHub Actions workflows that run every quality gate (lint, format, typecheck, workflow lint, commit messages, unit, integration and BDD tests) on each pull request and each push to `main`. The E2E smoke flows do not run in CI. They run locally, in a gate of the `pr` skill, before a pull request is opened. The repository has no workflow today, so none of these checks run automatically.

## Current state

Checked on 2026-12-13 on the current branch:

- `yarn lint`, `yarn format:check`, `npx tsc --noEmit` and `yarn test` pass locally. `yarn test` runs 96 Jest suites (579 tests) and then 7 Cucumber scenarios (19 steps) through `posttest`.
- The repository is public (`gh repo view`).
- `.github/` contains only `pull_request_template.md`. There is no `.github/workflows/`.
- Integration tests (`*.integration.test.tsx`) run inside `yarn test` with the unit tests. No command runs them alone.
- `format:check` covers `src/**` only. It fails on 8 files outside `src/` (`metro.config.js`, `tsconfig.json`, six `e2e/*.yaml`) and on 35 Markdown files.
- `tsc` includes `src/**/*` and `index.js`, without `checkJs`, so it does not check the root JavaScript config files. With `checkJs` on those files, the only finding is `metro.config.js`: the `node` module resolution does not find the type declarations that `@react-native/metro-config` ships in `dist/index.d.ts`.
- Node is pinned to 24.22.1 in `.nvmrc` and `engines`. Yarn is pinned to 1.22.22 in `packageManager`.
- The lefthook postinstall is skipped when the `CI` variable is set (`.specs/tooling/commitlint-setup.md`), so CI installs are not blocked by git hooks.
- `e2e-tests.md` defers CI to a later spec. `commitlint-setup.md` defers the commit range check to CI.

## Cost

GitHub bills Actions by runner minute (`docs.github.com/en/billing/reference/actions-runner-pricing`):

- **Public repository (current):** standard GitHub-hosted runners are free. The `ci.yml` jobs use standard Linux runners, so they cost nothing while the repository is public. Larger runners are billed even for public repositories, so this spec does not use them.
- **Private repository (if it changes):** Linux 2-core costs $0.006 per minute, drawn from the plan's included compute. Artifact and cache storage is billed separately.
- **E2E** costs nothing in GitHub, because it does not run in CI. It runs on the developer machine.

## References

- `.devin/rules/testing.md` (four test levels and the command for coverage)
- `.devin/rules/verification.md` and `AGENTS.md` (the commands the pipeline must run)
- `.devin/rules/security.md` (no secrets in the repository, no bypass of checks)
- `.devin/rules/dependencies.md` (no new npm dependency without approval)
- `.devin/rules/code-style.md` (formatting and lint rules)
- `.devin/skills/pr/SKILL.md` (the skill that opens the pull request, where the E2E gate runs)
- `.specs/testing/e2e-tests.md` (E2E flows, debug build, contacts seed)
- `.specs/testing/bdd-cucumber-integration.md` (Cucumber runs through `posttest`)
- `.specs/tooling/commitlint-setup.md` (commit range check, `CI` variable)
- `package.json`, `jest.config.js`, `cucumber.js`, `tsconfig.json`, `.prettierignore`, `.nvmrc`
- `e2e/scripts/seed-contacts.sh` (contacts seed for Android and iOS)

## Scope

**In scope:**
- `ci.yml`: quality gates, workflow lint and test levels on pull requests and pushes to `main`.
- Wider `format:check` (root JavaScript and JSON, type declarations, E2E YAML and workflow YAML) and a typecheck of the root JavaScript files.
- Least-privilege permissions and hardening of `ci.yml`.
- `.github/dependabot.yml`, to keep the pinned action SHAs up to date. It covers only the `github-actions` ecosystem.
- `.devin/skills/pr/SKILL.md`, to run the E2E gate before a pull request is opened.
- `package.json` scripts, `AGENTS.md` and `.specs/testing/e2e-tests.md`, updated to match.

**Out of scope:**
- Required status checks and branch protection. The repository owner sets them in GitHub settings. The agent does not change repository settings.
- E2E in CI, on any trigger. E2E runs only in the `pr` skill gate.
- Markdown in `format:check`. Decided: it stays out, because it would reformat 35 files in `.specs/` and `.devin/skills/` that are outside this work.
- Release builds, store distribution, EAS or fastlane.
- A release-bundle check that the debug outcome switch is absent. It needs its own spec.
- Coverage thresholds. `.devin/rules/testing.md` sets no numeric minimum.
- Any change under `src/`. The layer rules of `hexagonal-architecture.md` do not apply to this work.

## Target behavior

- Every pull request shows the checks `quality` (lint, format, typecheck, workflow lint, commit messages) and `test` (unit, integration, BDD, coverage). A failing step makes its check red.
- A push to `main` runs the same checks.
- E2E does not run in CI, on pull requests or on `main`.
- Before a pull request is opened, the `pr` skill runs the E2E gate locally. It runs when the diff touches `src/`, `android/`, `ios/`, `e2e/`, `package.json` or `yarn.lock`. It runs both suites, on iOS and Android. If a flow fails, the pull request is not opened.
- No workflow uses a secret, a self-hosted runner or a token with write access.

## Plan

### 1) Run each test level with its own command (`package.json`, modify, tooling)

- Add `"test:unit"`: Jest without the integration files, for example `jest --testPathIgnorePatterns '/node_modules/' '\.spec\.ts$' '\.integration\.test\.tsx?$'`. The CLI flag replaces the list in `jest.config.js`, so the list is repeated here.
- Add `"test:integration"`: Jest with only the integration files, for example `jest --testPathPattern '\.integration\.test\.tsx?$'`.
- Keep `"test"` and `"test:bdd"` as they are.
- Tests: no new test files. Proof: the Jest test counts of `test:unit` and `test:integration` add up to the Jest count of `yarn test`.

### 2) Widen `format:check` and `format` (`package.json`, modify, tooling; formatting of 8 files)

- Use the same glob list in `format` and `format:check`:
  `"src/**/*.{ts,tsx,js,jsx,json}" "*.{js,json}" "types/**/*.ts" "e2e/**/*.{yaml,yml}" ".github/**/*.{yml,yaml}"`
- Markdown is not added. Decided: it would reformat 35 files in `.specs/` and `.devin/skills/`, outside this work.
- Run `yarn format` once. It changes `metro.config.js`, `tsconfig.json` and the six `e2e/*.yaml` files, and nothing under `src/`. Formatting only, no logic change.
- Proof: `yarn format:check` passes and reports the files of every pattern.

### 3) Typecheck the root JavaScript files (`tsconfig.tooling.json`, create; `types/metro-config.d.ts`, create; `package.json`, modify; tooling)

- `tsconfig.tooling.json` at the root extends `tsconfig.json` and turns on `allowJs` and `checkJs`. It sets `noEmit`, `module` to `commonjs` and `moduleResolution` to `node`. Its `include` is `*.config.js`, `index.js` and `types/**/*.ts`.
- `types/metro-config.d.ts` declares the module `@react-native/metro-config` and re-exports the types that the package ships in `dist/index.d.ts`. The `node` module resolution of the tooling config does not read the package's `exports` field, so the declaration points to that file directly. Hand-written signatures were rejected: they reject valid Metro options. It is not a suppression of the check.
- Add `"typecheck": "tsc --noEmit && tsc -p tsconfig.tooling.json"`.
- Fix any other finding in the same way. Do not add `@ts-ignore`, `@ts-expect-error` or a `checkJs` exclusion (`.devin/rules/security.md`).
- Tests: none. Proof: `yarn typecheck` passes. A deliberate type error in `metro.config.js` (a `/** @type {number} */` annotation on a string) makes it fail, and a new valid Metro option (for example `resolver.unstable_enablePackageExports`) still passes. Both are checked locally, then reverted, not committed.

### 4) Add the pull request and push pipeline (`.github/workflows/ci.yml`, create, tooling)

- Triggers: `pull_request` and `push` on `main`. Top-level `permissions: contents: read`. A `concurrency` group that cancels older runs of the same pull request.
- Common steps: checkout with `persist-credentials: false`, `corepack enable`, `actions/setup-node` with `node-version-file: .nvmrc` and `cache: yarn`, then `yarn install --frozen-lockfile`.
- Job `quality`:
  - `yarn lint`
  - `yarn format:check`
  - `yarn typecheck`
  - `yarn commitlint --from <base sha> --to <head sha>`, on pull requests only. The checkout uses `fetch-depth: 0`. The SHAs are passed through `env:`, not written into `run:`.
- Job `workflows`: `actionlint` on `.github/workflows/*.yml`. It uses the pinned release binary, verified with its published SHA-256 checksum. No third-party action is needed for it.
- Job `test`, with one step per level so each one shows on its own:
  - `yarn test:unit`
  - `yarn test:integration`
  - `yarn test:bdd`
  - `yarn test --coverage`, then upload `coverage/` as an artifact with `retention-days: 7`. This re-runs Jest and Cucumber (about 20 seconds). It keeps the command that `testing.md` names.
- Each step runs the exact command from `AGENTS.md`. No step uses `continue-on-error`.
- Every job sets `timeout-minutes`.

### 5) Least-privilege and hardening (`ci.yml`, modify, tooling)

Permissions. No job raises the top-level permission.

| Job | Token permission | Why |
| --- | --- | --- |
| `quality`, `workflows`, `test` | `contents: read` | Checkout, install, run checks. Artifact upload needs no extra permission |

Hardening rules:
- Every `actions/checkout` sets `persist-credentials: false`, because no job pushes.
- Every action is pinned to a full commit SHA, with its version in a comment. First-party `actions/*` are pinned the same way.
- No `pull_request_target`, no `workflow_run`, no self-hosted runners.
- No `${{ github.event.* }}` value is written into `run:`. Such values go through `env:`.
- No `secrets.*` reference.
- Artifacts set `retention-days: 7`.
- `actionlint` (step 4) checks the expressions and the action inputs.

### 6) Keep pinned actions up to date (`.github/dependabot.yml`, create, tooling)

- `version: 2` with one update entry: `package-ecosystem: "github-actions"`, `directory: "/"`, `schedule.interval: "weekly"`.
- No npm ecosystem is added. Dependabot for npm packages would be a separate decision (`.devin/rules/dependencies.md`).
- Dependabot pull requests run `ci.yml` like any other pull request.
- Tests: none. Proof: the Dependabot tab of the repository shows the `github-actions` ecosystem enabled after the merge.

### 7) Gate the `pr` skill on E2E (`.devin/skills/pr/SKILL.md`, modify, tooling)

Add a step between "Read the changes" and "Push the branch". It runs before anything is pushed.

1. Get the changed paths with `git diff --name-only <base>...HEAD`. If no path starts with `src/`, `android/`, `ios/` or `e2e/`, and none is `package.json` or `yarn.lock`, skip the gate and say so in the report.
2. Check the devices. The iOS simulator and the Android emulator must be booted (`xcrun simctl list devices booted`, `adb devices`). If one is missing, stop and ask the user to boot it. Never skip the gate silently.
3. Start Metro if it is not running.
4. Build and install the debug app from the current branch on both platforms: `./gradlew installDebug` in `android/`, and `xcodebuild` for the simulator followed by `xcrun simctl install` on the booted simulator. A build of an older commit is not allowed.
5. Seed the contacts: `./e2e/scripts/seed-contacts.sh android` and `./e2e/scripts/seed-contacts.sh ios <udid>`.
6. Run `yarn e2e:android` and `yarn e2e:ios`. Both must exit with code 0.
7. If a flow fails, stop. Do not push, do not run `gh pr create`. Report the failed flow and the Maestro output path. Do not retry inside the skill.

- Add the commands of steps 1 to 6 to the skill's `permissions.allow`. Do not change `permissions.deny`.
- Tests: none. Proof: the manual checks in Verification.

### 8) Document the commands and the pipeline (`AGENTS.md`, modify, docs)

- Add `yarn test:unit`, `yarn test:integration` and `yarn typecheck` to the Commands list. Replace `npx tsc --noEmit` in the Type check line with `yarn typecheck`.
- Add a short CI section: the `ci.yml` workflow and its jobs. State that E2E does not run in CI, and that the `pr` skill runs it before a pull request is opened.

### 9) Update the E2E spec (`.specs/testing/e2e-tests.md`, modify, docs)

- Replace "CI is deferred to a later spec" in the status line, in the risks and in the decisions with the decision: E2E does not run in CI. The `pr` skill gate runs it (link to this spec). Do not change the flows or the acceptance criteria.

## Verification

Run locally from the repository root:

- `yarn lint`
- `yarn format:check`
- `yarn typecheck`
- `yarn test:unit`
- `yarn test:integration`
- `yarn test:bdd`
- `yarn test --coverage`
- `yarn commitlint --from origin/main --to HEAD`
- `actionlint` on `.github/workflows/ci.yml`, with the same version the workflow pins.
- `grep -rn "e2e" .github/` returns nothing.

Manual checks (after the branch is pushed by the user):
- [ ] A pull request with a failing lint, format, typecheck, workflow lint, commit message or test turns the matching step red.
- [ ] Fixing that failure turns the check green.
- [ ] The owner marks the `quality` and `test` checks as required in GitHub settings.
- [ ] The Dependabot tab shows the `github-actions` ecosystem enabled.
- [ ] On a branch with a change in `src/`, the `pr` skill runs the gate and opens the pull request only after both E2E suites pass.
- [ ] With a deliberately broken flow on a branch, the `pr` skill stops before the push and reports the failed flow. Revert the break afterwards.
- [ ] On a branch that touches only `docs/` or `.specs/`, the `pr` skill skips the gate and says so.

## Acceptance criteria

- [x] `.github/workflows/ci.yml` runs on `pull_request` and on `push` to `main`.
- [x] No file under `.github/` runs the E2E suites.
- [x] The `quality` job has separate steps for lint, format, typecheck and, on pull requests, the commit range check.
- [x] The `workflows` job runs actionlint and passes.
- [x] The `test` job has separate steps for unit, integration and BDD tests, and one step for coverage.
- [x] `yarn test:unit` and `yarn test:integration` together run every Jest test that `yarn test` runs.
- [x] `yarn test:bdd` runs all Cucumber scenarios.
- [x] `yarn format:check` covers root `*.{js,json}`, `types/**/*.ts`, `e2e/**/*.{yaml,yml}` and `.github/**/*.{yml,yaml}`, and passes.
- [x] `yarn typecheck` passes and checks the root JavaScript config files with `checkJs`.
- [x] No `@ts-ignore`, `@ts-expect-error` or `checkJs` exclusion is added to make the typecheck pass.
- [x] Node comes from `.nvmrc`, and installs use `yarn install --frozen-lockfile`.
- [x] `ci.yml` sets top-level `permissions: contents: read`, and no job raises it.
- [x] Every `actions/checkout` sets `persist-credentials: false`.
- [x] `.github/dependabot.yml` covers only the `github-actions` ecosystem, on a weekly schedule.
- [x] `.devin/skills/pr/SKILL.md` runs the gate before the push, only when the diff touches the trigger paths.
- [x] The gate never pushes or opens a pull request after a failed E2E run, and it never skips a missing device silently.
- [x] Every `uses:` line in `ci.yml` is pinned to a full 40-character commit SHA.
- [x] actionlint is installed from a pinned version, verified with its SHA-256 checksum.
- [x] No workflow references `secrets.` or `pull_request_target`, or uses a self-hosted runner.
- [x] Every job sets `timeout-minutes`.
- [x] `AGENTS.md` lists the new commands, the `ci.yml` workflow, and the fact that E2E runs only in the `pr` skill gate.
- [x] `.specs/testing/e2e-tests.md` no longer says CI is deferred.
- [x] `package.json` changes only the scripts. `yarn.lock` is unchanged.
- [x] The local verification commands in this spec pass.

## Risks

- **Gate lives in the skill.** A pull request opened from the GitHub web interface or with `gh pr create` directly skips the gate. GitHub cannot block the creation of a pull request. Mitigation: open pull requests with the `pr` skill. A required check would block the merge, not the creation, and is a separate decision.
- **Local devices and time.** The gate needs a booted iOS simulator and Android emulator on the developer machine, and it takes as long as both E2E suites. Mitigation: the skill stops and asks when a device is missing.
- **Debug build and Metro.** The E2E flows need a debug build, and the debug build loads JavaScript from Metro. Mitigation: the gate starts Metro (step 3). If the debug build does not load from a running Metro, embed the bundle in the debug build instead.
- **Test-only outcome switch in debug builds.** The E2E gate depends on the debug build. The release build check is out of scope, so the switch is not verified in release. Mitigation: a separate spec.
- **Stricter `checkJs`.** Future edits to root JavaScript files must pass the typecheck. Mitigation: fix the cause in the file, not the check.
- **Shallow checkout.** The commit range check fails on a shallow clone. Mitigation: `fetch-depth: 0` on the `quality` job.
- **Formatting diff.** The wider `format` changes 8 files outside `src/`. Mitigation: formatting only, reviewed in the diff.

## Open questions

None.
