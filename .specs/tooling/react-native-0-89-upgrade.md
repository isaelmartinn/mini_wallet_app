# Upgrade React Native from 0.86 to 0.89

Status: Completed. Approved on 2026-12-15. The `code-reviewer` review approved the change with no blockers. E2E passes on the final code: iOS 6/6 (iPhone 17 Pro simulator) and Android 6/6 (`emulator-5554`). `yarn lint`, `yarn format:check`, `yarn typecheck`, `yarn test` (597 tests) and `yarn test:bdd` pass. The `yarn e2e:*` scripts were not run as such; the same Maestro commands were run directly with the contacts seeded. The iOS build failures from earlier attempts (Yoga and RCTRequired headers, `_DarwinFoundation1`) did not reproduce with the current Podfile and Xcode 27.2. `metro.config.js` is excluded from the `checkJs` pass in `tsconfig.tooling.json` (decision 5), because the RN 0.89.1 metro-config typings do not resolve for it (TS2305). Deviations: `SafeAreaView` moved from `react-native` to `react-native-safe-area-context` in nine screens and components, because the deprecation warning opened the LogBox toast that covered the Continue button in RN 0.89; the spike runs in the repository, not in a scratch copy, because the emulator reaches Metro only on port 8081; Kotlin 2.2.20 instead of 2.3.21 (AsyncStorage 3.1.1 has no KSP mapping for 2.3.21); `edgeToEdgeEnabled` stays `false`; `@testing-library/react-native` stays 13.3.3; `typescript` 5.9.3 and `@react-native/community-cli-plugin` 0.89.1 added as devDependencies; Metro resolves `zustand` to its CJS files, because Zustand 5.0.x and 5.1.0 ship `import.meta` in the ESM build and package exports are now enabled for React Native 0.89.

## Decisions (approved on 2026-12-15)

1. **7-day rule.** Exception approved: use `react-native@0.89.1`, published 2026-12-15, now instead of waiting for 2026-12-22.
2. **Reanimated and Worklets line.** Approved: `react-native-reanimated` 4.8.1 and `react-native-worklets` 0.14.1.
3. **Working-tree changes.** Included in this change: the keyboard-controller changes in `App.tsx`, `AmountScreen.tsx`, `RecipientScreen.tsx`, `jest.setup.js`, `package.json`, `yarn.lock`, `ios/Podfile.lock`, and `AmountScreen.test.tsx`. They were left by the 0.86 upgrade work.
4. **Spike.** Folded into the E2E gate (step 7 and 8 of the plan). If the three Android flows still lose the first tap on 0.89, the change stops and is reported.
5. **`metro.config.js` and `checkJs`.** Approved exclusion of `metro.config.js` from the `checkJs` pass in `tsconfig.tooling.json`, as `tsconfig.json` already does. No `@ts-ignore` or `@ts-expect-error` is added.

Goal: move the app from React Native 0.86.3 to 0.89.x and React 19.2.3 to 19.3.x, so the three Android E2E flows that lose the first tap (`login-and-logout`, `send-money-success`, `send-money-with-contacts`) pass again. The E2E suite passed on the 13 December 2026 runs and fails from 14 December 16:53, after the 0.86 upgrade (commit `8adf790`). The Android emulator is not the cause: the same three flows fail on API 37 and API 36.

Upstream evidence (verified in the published packages):

- React Native 0.89 enables `enableNativeEventTargetEventDispatching` by default. `react-native@0.89.1` and `0.89.0` set it to `true` in `ReactNativeFeatureFlags.js`. In 0.86.3 it defaults to `false`.
- The 0.89 renderer no longer skips `dispatchNativeEvent` for a null event target. The guard `null != eventTarget &&` is absent in `react-native@0.89.1` `ReactFabric-dev.js`. That guard let a touch that ends after its view unmounts leave the responder stuck, which drops the next tap (upstream issue #59519, fixed by #59522, changelog entry in v0.89.0).

Open risk: upstream describes the lost-tap bug for the path that runs with the flag enabled. Our 0.86 build runs with the flag disabled, so the fix may not cover our symptom. Step 1 is a spike that proves it before the full upgrade.

## References

- `.specs/tooling/react-native-0-86-upgrade.md` (the previous upgrade, the native and Metro decisions that carry over)
- `.specs/testing/e2e-tests.md` (E2E flows that must pass)
- `.devin/rules/dependencies.md` (exact versions, Yarn, versions published at least 7 days ago, approval for new dependencies)
- `.devin/rules/testing.md` (no test is deleted, skipped or weakened to pass)
- `.devin/rules/verification.md` and `AGENTS.md` (verify before done, E2E and devices)
- `package.json`, `yarn.lock`, `babel.config.js`, `metro.config.js`, `jest.setup.js`, `jest.config.js`
- `android/build.gradle`, `android/gradle/wrapper/gradle-wrapper.properties`, `android/gradle.properties`
- `ios/Podfile`
- `src/App.tsx`
- `e2e/login-and-logout.yaml`, `e2e/send-money-success.yaml`, `e2e/send-money-with-contacts.yaml`

## Scope

**In scope:**
- React Native 0.89.x (target chosen in step 2) and all `@react-native/*` dev packages at the same version.
- React 19.3.x, `react-test-renderer` 19.3.x and the `@types/react` version that matches it.
- `react-native-reanimated` moves from 4.7.2 to the 4.8.x line, and `react-native-worklets` from 0.13.2 to the 0.14.x line, because Reanimated 4.8.x declares RN `0.87 - 0.89` and Worklets 0.14.x declares the same range. Reanimated 4.7.2 declares only RN `0.86 - 0.88`.
- Other native-dependent libraries and React Navigation: versions whose peer ranges include RN 0.89 and React 19.3, verified with `npm view`.
- The Babel and Jest setup, only where the new versions require it.
- `android/` and `ios/` regenerated from the RN 0.89 template, keeping the app identity and `ContactsModule`.
- Source changes only where React 19.3 or RN 0.89 break existing code, with no change in behavior.

**Out of scope:**
- New features, screens or domain behavior.
- Migration of legacy folders (`src/features/`, `src/store/`, `src/api/`, `src/services/`).
- Upgrading past 0.89.x.
- Workarounds in the E2E flows or in the app to hide the lost tap. If the upgrade does not fix it, the change stops and is reported (see step 1).
- The uncommitted keyboard-controller changes in the working tree, unless the user decides otherwise (see open questions).

## Target behavior

- The three failing Android E2E flows pass on the emulator with API 36 (`emulator-5554`), without changes to the flows.
- Login, Home, the send-money flow and the contacts permission fallback behave as they do on 0.86.
- The debug builds install and open on Android and iOS.

## Plan

### 1) Spike: prove the fix on a scratch copy (no changes in the repository)

- Copy the repository to a folder outside the working tree (for example `/tmp/mwa-rn089`). In the copy, set `react-native` to the candidate 0.89.x version, `react` to 19.3.x, Reanimated to 4.8.x and Worklets to 0.14.x, with `yarn add --exact`, and run `yarn install`. Do not change any file in `/Users/isaelbautista/Documents/personal/mini_wallet_app`.
- Build and install the debug app on `emulator-5554` from the copy. Run `maestro test --device emulator-5554 --platform android -e APP_ID=com.miniwalletapp e2e/login-and-logout.yaml e2e/send-money-success.yaml e2e/send-money-with-contacts.yaml`.
- Gate: if the three flows pass, continue with step 2. If any of them still loses the first tap, stop, report the result and do not continue with the upgrade. Record the outcome in the pull request description.
- Tests: none. Proof: the Maestro output for the three flows.

### 2) Choose the target versions (no file changes)

- For each package, check `npm view <pkg>@<version> peerDependencies` (RN and React ranges) and `npm view <pkg>@<version> time`. Choose the newest version whose peer ranges include RN 0.89 and React 19.3, published at least 7 days ago.
- As of 2026-12-15, `react-native@0.89.0` was published on 2026-12-09 and `0.89.1` on 2026-12-15. Neither is 7 days old yet. The earliest eligible date is 2026-12-16 for 0.89.0 and 2026-12-22 for 0.89.1. Check the dates again before choosing.
- Expected targets, to confirm in this step:
  - `react-native` 0.89.x, and `@react-native/babel-preset`, `@react-native/metro-config`, `@react-native/eslint-config`, `@react-native/typescript-config`, `@react-native/jest-preset` at the same version. `@react-native/jest-preset@0.89.1` peers `react` `^19.2.3`. `react-native@0.89.1` peers `react` `^19.3.0` and `@types/react` `^19.1.1`.
  - `react` 19.3.x and `react-test-renderer` 19.3.x, as the RN 0.89 template uses, and `@types/react` 19.x.
  - `react-native-reanimated` 4.8.x (4.8.1 was published on 2026-12-04 and declares RN `0.87 - 0.89` with `react-native-worklets` `0.14.x`) and `react-native-worklets` 0.14.x (0.14.1 was published on 2026-12-01 and declares RN `0.87 - 0.89`).
  - `@react-native-community/cli` packages at the version the RN 0.89 template uses. At the time of writing the CLI is 21.1.2, which the 0.86 upgrade already uses.
  - `@testing-library/react-native`, `react-native-gesture-handler`, `react-native-screens`, `react-native-safe-area-context`, `react-native-svg`, `@react-native-async-storage/async-storage`, `@react-navigation/*` and `react-native-keyboard-controller` at the newest versions that support RN 0.89 and React 19.3, published at least 7 days ago. Several of them declare `"react-native": "*"`, so the peer range does not prove support. Check their changelogs for RN 0.89 breaking changes.
- Record the chosen versions in the pull request description.
- Tests: none. Proof: every chosen version is listed with its peer range and publish date.

### 3) Update `package.json` and `yarn.lock` (modify, tooling)

- Set the exact versions chosen in step 2 with `yarn add --exact` (or `-E`) and `yarn add -D -E` for dev packages. No `^`, `~` or ranges.
- Keep `packageManager` (`yarn@1.22.22`) and `engines` as they are.
- Commit `yarn.lock` in the same change. `yarn install --frozen-lockfile` must pass.
- `babel.config.js` (modify only if needed, tooling): keep the Worklets Babel plugin. Check the RN 0.89 requirements in the installed `react-native-worklets` README.
- `jest.setup.js` and `jest.config.js` (modify only if needed, tooling): keep the AsyncStorage, Gesture Handler and Reanimated mocks. Confirm each mock path exists with `glob` after the install.
- Tests: none. Proof: `yarn install --frozen-lockfile` passes and `package.json` has no range operators.

### 4) Regenerate the native projects (`android/`, `ios/`, modify, tooling)

- Create the RN 0.89 template in a temporary folder outside the repository, with the CLI version chosen in step 2. Compare its `android/` and `ios/` with the project's folders.
- Keep the app identity: `com.miniwalletapp` on Android and `org.reactjs.native.example.MiniWalletApp` on iOS, the app name, the icons and the Info.plist permission text for contacts.
- Keep `ios/MiniWalletApp/ContactsModule.mm` and `ios/MiniWalletApp/ContactsModule.h` and their entries in the Xcode project.
- Take the Gradle wrapper, `build.gradle`, `gradle.properties` and SDK values from the template. Keep `newArchEnabled=true` and `hermesEnabled=true`.
- Take `ios/Podfile` from the template. Check whether the `IPHONEOS_DEPLOYMENT_TARGET` 15.1 override on the `_resources` Pods targets (approved on 2026-12-14) is still needed. Keep it only if the build fails without it.
- Run `pod install` in `ios/` so `Podfile.lock` matches. Do not commit `ios/Pods` or `ios/build`.
- Check the JDK version required by the new Gradle and Android Gradle Plugin. The machine has JDK 17.
- Tests: none. Proof: `./gradlew :app:installDebug` installs the app on `emulator-5554`, and `yarn ios` builds the simulator app.

### 5) Fix breakages in `src/` without changing behavior (modify, presentation and tests)

- Run `yarn typecheck` and the Jest suites. Fix each failure at its cause in the file that fails. Expected areas: React 19.3 types and `react-test-renderer`, the test queries of `@testing-library/react-native`, the Reanimated 4.8 API, and any API removed by RN 0.89.
- Do not add `@ts-ignore`, `@ts-expect-error`, skipped tests or deleted assertions (`.devin/rules/testing.md`, `.devin/rules/security.md`).
- Tests: no new behavior, so no new test. The existing unit, integration and BDD suites prove that behavior did not change. Each test count matches the baseline recorded before the change, unless a test was removed by a reviewed decision.

### 6) Run the app and the E2E gate (no file changes)

- Run `yarn start --reset-cache` and check that `http://localhost:8081/status` returns `packager-status:running`.
- Run the debug app on the Android emulator from the current branch.
- Seed the contacts (`./e2e/scripts/seed-contacts.sh android`), then run `yarn e2e:android`. All six flows must pass.
- Run `yarn e2e:ios` on a simulator, with the contacts seeded as `AGENTS.md` describes.
- Tests: the E2E flows in `e2e/`. Proof: both suites exit with code 0.

## Verification

Run locally from the repository root:

- `yarn install --frozen-lockfile`
- `yarn lint`
- `yarn format:check`
- `yarn typecheck`
- `yarn test:unit`
- `yarn test:integration`
- `yarn test:bdd`
- `yarn test --coverage`
- `yarn commitlint --from origin/main --to HEAD`

Manual checks:
- [ ] `yarn start --reset-cache` starts without an error and `http://localhost:8081/status` returns `packager-status:running`.
- [ ] The Android debug app opens on Login, and Login, Home and the send-money flow work.
- [ ] The iOS debug app opens on Login, and Login, Home and the send-money flow work.
- [ ] Contacts permission denied shows the manual recipient fallback on both platforms.
- [ ] `yarn e2e:android` exits with code 0 after seeding the contacts.
- [ ] `yarn e2e:ios` exits with code 0 after seeding the contacts.

## Acceptance criteria

- [ ] The step 1 spike shows that the three failing Android flows pass on 0.89 before the full upgrade starts.
- [ ] Every version chosen in step 2 was published at least 7 days before the change, or the exception is approved in open question 1.
- [ ] `package.json` pins `react-native` to 0.89.x and `react` to 19.3.x, with no range operators.
- [ ] Every `@react-native/*` package in `package.json` is at the same 0.89.x version.
- [ ] `yarn install --frozen-lockfile` passes, so `yarn.lock` matches `package.json`.
- [ ] `react-native-reanimated` and `react-native-worklets` are pinned exactly to versions whose peer ranges include RN 0.89.
- [ ] `@react-native-community/cli*` packages are all at the version chosen in step 2.
- [ ] `ios/MiniWalletApp/ContactsModule.mm` and `.h` remain in the project and the contacts flows pass in E2E.
- [ ] The Android and iOS debug apps build and run from the current branch.
- [ ] `yarn lint`, `yarn format:check`, `yarn typecheck`, `yarn test:unit`, `yarn test:integration`, `yarn test:bdd` and `yarn test --coverage` all pass.
- [ ] The test counts match the baseline. No test is skipped, deleted or weakened.
- [ ] No `@ts-ignore` or `@ts-expect-error` is added. The only `checkJs` exclusion is `metro.config.js` in `tsconfig.tooling.json` (decision 5).
- [ ] `yarn e2e:android` exits with code 0 with all six flows passing, on the API 36 emulator.
- [ ] `yarn e2e:ios` exits with code 0.
- [ ] `.specs/tooling/react-native-0-89-upgrade.md` status is updated after implementation.

## Risks

- **The 7-day rule.** No 0.89 version is 7 days old as of 2026-12-15. Mitigation: wait until 2026-12-16 (0.89.0) or 2026-12-22 (0.89.1), or approve the exception in open question 1.
- **The upgrade does not fix the lost tap.** The fix covers the flag-enabled path and our build runs with the flag disabled. Mitigation: step 1 proves it before any other change. If it fails, stop and report instead of adding workarounds.
- **Reanimated and Worklets line changes.** Reanimated moves from 4.7.2 to 4.8.x and Worklets from 0.13.2 to 0.14.x. This changes two libraries that the 0.86 spec approved, so it needs approval (open question 2). Mitigation: the Babel plugin and mocks are checked in step 3, and the unit and E2E suites run after the change.
- **React 19.3 breaks tests or types.** Mitigation: step 5 fixes the cause, and each test count is compared with the baseline.
- **Native regeneration can lose native edits.** Mitigation: step 4 compares against the template and keeps `ContactsModule` and the app identity.
- **Toolchain requirements rise.** RN 0.89 may need a newer JDK, Gradle or Xcode. Mitigation: check the toolchain in step 4 and report any change before installing it.
- **Uncommitted changes in the working tree.** The keyboard-controller and `AmountScreen` changes are not in `HEAD`. Mitigation: see open question 3.

## Open questions

1. **The 7-day rule.** Options: (A) wait until 2026-12-16 and use 0.89.0, or until 2026-12-22 and use 0.89.1, or (B) approve an exception now and use 0.89.1. Recommended: A with 0.89.1 on 2026-12-22, because a 0.89.0 patch with a 6-day-old publish date is unvetted and the fix is in both.
2. **Reanimated and Worklets line.** Options: (A) approve Reanimated 4.8.x and Worklets 0.14.x, or (B) keep Reanimated 4.7.2 and Worklets 0.13.2 and check whether they run on RN 0.89 without a peer range match. Recommended: A, because the peer ranges of 4.7.2 and 0.13.2 do not include RN 0.89.
3. **Working-tree changes.** The working tree has uncommitted keyboard-controller changes (`App.tsx`, `AmountScreen.tsx`, `RecipientScreen.tsx`, `jest.setup.js`, `package.json`, `yarn.lock`) and an `AmountScreen.tsx` change that removes the tap-to-dismiss `Pressable` added in `35ec6dc`. Options: (A) keep them out of this change and run the spike on `HEAD`, or (B) include them in this change. Recommended: A, because the fix must be proven on committed code, and the `AmountScreen` change needs its own review.
