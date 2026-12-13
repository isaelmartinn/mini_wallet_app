# E2E Tests

Status: Completed. The outcome switch is a debug-only override (`src/core/debug/ForcedOutcomeControl`, wired in `src/core/di/providers/TransactionsProvider`) driven from a debug picker that opens with a long press on the Login title, the iOS contacts seed edits the simulator AddressBook database, and the release check inspected the production JS bundle rather than an installed release build. E2E does not run in CI. The `pr` skill runs it locally before a pull request is opened (`.specs/tooling/ci-pipeline.md`).

Goal: prove that the whole app works on a simulator or emulator, driven through its UI, with real navigation, real storage and the real native contacts module. E2E is the top level of the pyramid. It runs few flows, the critical ones.

## References

- `.devin/rules/testing.md` (levels, rules for mocks)
- `.specs/testing/integration-tests.md` (what is already covered below this level)
- `.specs/mini_wallet_app_req.txt` (the flow and the scenarios the challenge requires)
- `android/` and `ios/` (native projects, including `ContactsModule`)

## Scope

**Real:** the built app, React Navigation, AsyncStorage, the native `ContactsModule`, and the device or simulator permission dialogs.

**Controlled:**
- Contacts: seed the simulator or emulator contact list before a run, so the test does not depend on personal data.
- Transaction outcome: the app picks the outcome at random (`transactionsApi`). E2E cannot depend on luck. See Decisions.
- Permissions: each test starts with a known permission state (granted, denied or not asked).

**Out of scope:** exhaustive edge cases. Those are covered by unit and integration tests. E2E checks that the flows work end to end.

## Smoke flows

These run on both iOS and Android before a release is considered ready.

1. **Login and logout.** Log in with an email, reach Home, log out, and return to Login.
2. **Session persists.** Log in, restart the app, and reach Home without logging in again.
3. **Send money, success.** Home, amount, recipient (manual), summary, result. The result shows the receipt.
4. **Send money with contacts.** Grant contacts permission, pick a seeded contact, and reach the summary.
5. **Permission denied.** Deny contacts permission. The manual fallback appears, and the flow still completes.

Insufficient funds, network errors with retry and timeout are not repeated here. They are covered by the integration level (flows 5, 7 and 8 in `integration-tests.md`). E2E tests the device behavior, not the rules.

## Location and tooling

Tool: Maestro (decided on 2026-12-12). Flows are YAML files that the Maestro CLI runs against the app installed on a simulator or emulator. Maestro is not an npm package, so `package.json` does not change. Its installation is a local prerequisite, documented in `AGENTS.md`.

Consequences:
- The flows are not TypeScript and are not run by Jest. `yarn test` does not run them. They have their own command.
- The TypeScript and lint rules do not apply to the YAML flows. Keep each flow short and named after the flow.
- Tasks that Maestro does not do itself, such as seeding contacts or forcing the transaction outcome, run before the flow, with a script or the test-only switch (see Decisions).

Location: `e2e/` at the repository root (decided on 2026-12-12). It is the convention of Maestro, and E2E flows are not owned by any module.

## Acceptance criteria

- All five smoke flows pass on iOS and Android.
- No flow depends on random outcomes. Flows 3 and 4 force success with the test-only switch.
- No flow depends on the real contacts of the developer.
- A failing run stores the screenshot or log needed to diagnose it.
- The test-only switch for outcomes does not ship in release builds.
- The E2E command is documented in `AGENTS.md` and runs on a clean checkout.

## Risks

- **Random outcome.** The most important risk. The test-only switch touches production code and must not reach release builds. The mechanism is shown to the user before it is merged.
- **Contacts seed and permissions.** Maestro does not manage the contact list. The seed must run before each run, with a script that works on both the iOS simulator and the Android emulator. How Maestro handles the permission dialogs must be verified in the spike.
- **No CI run.** E2E does not run in CI (`.specs/tooling/ci-pipeline.md`). It runs only in the `pr` skill gate, so a break that lands on `main` without a gate run is not caught automatically.
- **Speed.** The 2-second transaction delay makes each flow slow. Several flows will take minutes.

## Decisions needed

1. **Outcome control (approved on 2026-12-12).** A test-only switch in the app forces the transaction outcome. Flows 3 and 4 use it to force success. The switch is active only in debug builds and must not reach release builds. The exact mechanism is chosen in the spike and shown to the user before it is merged, and it is verified in a release build.
2. **CI (decided).** E2E does not run in CI. The `pr` skill gate runs it before a pull request is opened, when the diff touches the trigger paths. See `.specs/tooling/ci-pipeline.md`.

## Plan

1. Decide CI. Done: E2E stays out of CI (see Decisions).
2. Install Maestro and run one smoke flow (flow 1) on the iOS simulator and the Android emulator.
3. Add the outcome control and the contacts seed.
4. Write flows 2 to 5, one per commit.
5. Document the commands in `AGENTS.md`.
6. Run `yarn lint`, `yarn test`, `yarn format:check` and `npx tsc --noEmit`, then invoke the `verify` skill.
