# Commitlint Setup

Status: Completed. Deviations: the range check in step 6 cannot pass on `HEAD~1..HEAD` yet, because the change is not committed and `HEAD` (`3ac9f4c`, a squash merge titled with a `(#24)` suffix) has a 76-character header. The commit hook was checked by running `git commit` with an invalid message, which the hook rejected, and by running the hook script directly with a valid message. `commitlint.config.js` is not linted by ESLint, because `.eslintignore` ignores `*.config.js`. Lint, tests (471), format and type checks pass.

Goal: reject commit messages that do not follow Conventional Commits before they are created, using commitlint and a git `commit-msg` hook managed by lefthook. The rules match the `commit` skill (`.devin/skills/commit/SKILL.md`).

## References

- `.devin/skills/commit/SKILL.md` (types, scope, subject and header rules)
- `.devin/rules/dependencies.md` (exact versions, yarn, approval for new dependencies)
- `.devin/rules/verification.md`
- `AGENTS.md` (commands section)

## Scope

- In: three devDependencies, `commitlint.config.js`, `lefthook.yml`, the `commitlint` script in `package.json`, and the commands list in `AGENTS.md`.
- Out: rewriting existing commits (for example `Feat/hexagonal arch (#23)` stays as it is), other lefthook hooks such as pre-commit lint, a CI check on pull requests, and changes to the `commit` skill.
- No application code changes. No business logic, so no new unit tests are required. Hook behavior is checked manually (see step 6).

## Decisions

1. **Shared config.** Extend `@commitlint/config-conventional`. Its `type-enum` already contains the 11 types listed in the `commit` skill (`build`, `chore`, `ci`, `docs`, `feat`, `fix`, `perf`, `refactor`, `revert`, `style`, `test`), so no type override is needed.
2. **Header length.** Override `header-max-length` to 72, as the `commit` skill states. The preset allows 100.
3. **Subject case.** Keep the preset rule (`subject-case` never `sentence-case`, `start-case`, `pascal-case` or `upper-case`). It allows lowercase subjects and proper nouns such as `ADR` or `GitHub`. A strict `lower-case` rule would reject them.
4. **Body and footers.** Keep the preset limits (`body-max-line-length` and `footer-max-line-length` at 100). The `Co-Authored-By` trailer fits inside 100 characters.
5. **Hook manager.** Use `lefthook`. commitlint only validates a message. It does not install itself into git, so it needs a trigger: a hook manager (lefthook or husky) or a plain git hook. Lefthook is chosen. Its config lives in `lefthook.yml`, which is versioned, and its npm `postinstall` runs `lefthook install` automatically, so no `prepare` script is needed. The postinstall step is skipped when the `CI` environment variable is set, unless `LEFTHOOK` is also set.
6. **Exact versions.** Pin `@commitlint/cli@20.5.3`, `@commitlint/config-conventional@20.5.3` and `lefthook@2.2.4` with `yarn add --dev --exact`.
   - `@commitlint/*@21.3.0` is the latest release, but its `engines` field requires Node `>=22.12.0`. The project pins Node `20.19.4` (`.nvmrc`, `engines.node`), so 21.x would not run on the project's Node version.
   - `@commitlint/*@20.5.3` was published on 2026-04-30 and requires Node `>=18`.
   - `lefthook@2.3.2` is the latest release, but it was published on 2026-12-07, less than 7 days ago. `lefthook@2.2.4` was published on 2026-11-26.
   - Re-check the publish dates when the spec is implemented. Use a newer version only if it is at least 7 days old.

## Steps

### 1. Add dependencies (after approval)

- Run `yarn add --dev --exact @commitlint/cli@20.5.3 @commitlint/config-conventional@20.5.3 lefthook@2.2.4`.
- Keep `yarn.lock` in the same change.

### 2. Add the commitlint config

Create `commitlint.config.js` at the repository root (CommonJS, because `package.json` has no `"type": "module"`):

```js
module.exports = {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'header-max-length': [2, 'always', 72],
  },
};
```

### 3. Add the lefthook config

Create `lefthook.yml` at the repository root:

```yaml
commit-msg:
  commands:
    commitlint:
      run: yarn commitlint --edit {1}
```

- `{1}` is the path to the commit message file that git passes to the `commit-msg` hook.
- If the hook is not installed after `yarn install`, run `yarn lefthook install` once.

### 4. Update package.json scripts

- Add `"commitlint": "commitlint"` so developers can check ranges, for example `yarn commitlint --from origin/main --to HEAD`.
- Do not add a `prepare` script. The lefthook postinstall handles installation.

### 5. Document the command

- Add the range check command to the Commands list in `AGENTS.md`.

### 6. Verify the hook

Run these checks from the repository root:

- `echo "feat(auth): add session restore" | yarn commitlint` passes.
- `echo "Added stuff." | yarn commitlint` fails (type, case and full stop).
- `echo "feat: $(printf 'x%.0s' {1..80})" | yarn commitlint` fails (header longer than 72).
- Make a commit with a valid message, then a commit with an invalid message, on a scratch branch, and confirm the invalid one is rejected. Delete the scratch branch afterwards. Do not push.
- `yarn commitlint --from HEAD~1 --to HEAD` passes for the commit that holds this change.

### 7. Run the project checks

- `yarn lint` (this also lints `commitlint.config.js`; fix any finding without disabling the rule).
- `yarn test`
- `yarn format:check`
- `npx tsc --noEmit`
- Invoke the `verify` skill, as `.devin/rules/verification.md` requires for source and tooling changes.

## Acceptance criteria

- A commit with a non-conforming message is rejected by the `commit-msg` hook.
- A commit with a conforming message, including the Devin trailers, is accepted.
- `yarn install` on a fresh clone installs the hook without manual steps.
- `yarn lint`, `yarn test`, `yarn format:check` and `npx tsc --noEmit` pass.
- The three dependencies are pinned with exact versions, and `yarn.lock` is in sync.

## Open questions

- **Node version.** This spec pins commitlint 20.x to match Node 20.19.4. If the project moves to Node 22.12 or later, the spec can use 21.x. Which option do you prefer?
- **CI.** Should a pull request workflow also run `yarn commitlint --from origin/main --to HEAD`? The repository has no workflow today, so this would be a separate spec.
