# Upgrade React Native from 0.76 to 0.86

Status: Approved on 2026-12-14. Implementation done, E2E and manual checks pending. Deviations: the CLI packages are at 21.1.2 (Device Hub support for Xcode 27), the Podfile keeps a deployment-target override of 15.1 scoped to the `_resources` Pods targets, `AppDelegate` uses `RCTReactNativeFactory`, and Metro runs with `unstable_enablePackageExports: false`.

Goal: move the app from React Native 0.76.5 to 0.86.3 and React 18 to React 19, so the Metro dev server starts again and the project runs on a supported React Native line. The dev server crashes today because `@react-native-community/cli` 20.2.0 (added in commit `23739c5`, 2026-12-11) no longer exports `indexPageMiddleware`, which RN 0.76.5 needs. The CLI 20.x line is built for RN 0.81 and newer, so the fix is to upgrade React Native, not to pin the CLI back.

## Current state

Checked on 2026-12-14 on the current branch:

- `yarn start --reset-cache` fails with `Cannot read properties of undefined (reading 'handle')`. Cause: `indexPageMiddleware` is `undefined` in `@react-native-community/cli-server-api` 20.2.0.
- `react-native` 0.76.5, `react` 18.3.1, `@react-native-community/cli` 20.2.0, `metro` 0.81.5 (pulled in by RN 0.76.5).
- `@react-native/community-cli-plugin` 0.81.0 and newer have `@react-native-community/cli` as a peer dependency and no longer import `indexPageMiddleware` from it. RN 0.86.3 uses Metro 0.84 and needs React `^19.2.3`.
- `react-native-reanimated` 3.17.0 is a peer of `@react-navigation/drawer` 7.10.3 and is used by the Babel plugin. It is not imported in `src/`. Reanimated 4.7.x supports RN 0.86 and requires `react-native-worklets` 0.13.x.
- `android/` uses Gradle 8.10.2, compileSdk 35, minSdk 24 and `newArchEnabled=true`. `ios/Podfile` sets `IPHONEOS_DEPLOYMENT_TARGET` to 15.1 for all pods, with a comment about Xcode 27.
- `ios/MiniWalletApp/ContactsModule.mm` and `.h` are the only custom native code. They use `RCT_EXPORT_MODULE` and `RCT_EXPORT_METHOD`.
- `.nvmrc` and `engines.node` are 24.22.1. RN 0.86.3 accepts Node `^20.19.4 || ^22.13.0 || ^24.3.0 || >=25`, so the Node version does not change.

## References

- `.devin/rules/dependencies.md` (exact versions, Yarn, approval for new dependencies, versions published at least 7 days ago)
- `.devin/rules/testing.md` (no test is deleted or weakened to pass)
- `.devin/rules/verification.md` and `AGENTS.md` (verify before done, E2E and devices)
- `.specs/tooling/ci-pipeline.md` (commands that CI runs)
- `.specs/testing/e2e-tests.md` (E2E flows that prove the native app works)
- `package.json`, `yarn.lock`, `babel.config.js`, `jest.config.js`, `jest.setup.js`, `metro.config.js`
- `android/build.gradle`, `android/gradle/wrapper/gradle-wrapper.properties`, `android/gradle.properties`
- `ios/Podfile`, `ios/MiniWalletApp/ContactsModule.mm`, `ios/MiniWalletApp/ContactsModule.h`
- `src/core/testing/renderWithDI/renderWithDI.tsx`, `src/App.tsx` (SafeAreaProvider)

## Scope

**In scope:**
- React Native 0.86.3 and all `@react-native/*` dev packages at 0.86.3.
- React 19.2.3 and the type and test packages that must match it.
- Native-dependent libraries and React Navigation: versions whose peer range includes RN 0.86 and React 19.
- The Babel plugin and Jest setup that change with those versions.
- `android/` and `ios/` regenerated from the RN 0.86 template, keeping the app identity and `ContactsModule`.
- Source changes only where React 19 or RN 0.86 break the existing code, with no change in behavior.

**Out of scope:**
- New features, new screens or new domain behavior.
- Migration of legacy folders (`src/features/`, `src/store/`, `src/api/`, `src/services/`).
- Enabling or disabling the new architecture. It stays enabled.
- Releasing, signing, store distribution, EAS or fastlane.
- Upgrading past 0.86.x (for example to 0.89) in the same change.

## Target behavior

- `yarn start --reset-cache` starts the dev server with no error and serves the JavaScript bundle.
- The Android and iOS debug builds install and open on the Login screen. Login, Home, the send-money flow and the contacts permission fallback behave as they do on 0.76.
- The E2E flows pass on both platforms.

## Plan

### 1) Record the baseline (no file changes)

- On the current branch, run `yarn lint`, `yarn format:check`, `yarn typecheck` and `yarn test`. Save the Jest suite and test counts and the Cucumber scenario count.
- Tests: none. Proof: the counts are written in the pull request description, so the upgrade can be compared against them.

### 2) Choose the target versions (no file changes)

- For each package, check the version with `npm view <pkg>@<version> peerDependencies` (RN and React ranges) and `npm view <pkg>@<version> time`. Choose the newest version whose peer ranges include RN 0.86 and React 19, published at least 7 days ago.
- Expected targets, to confirm in this step:
  - `react-native` 0.86.3, and `@react-native/babel-preset`, `@react-native/metro-config`, `@react-native/eslint-config`, `@react-native/typescript-config`, `@react-native/jest-preset` at 0.86.3.
  - `react` 19.2.3, `react-test-renderer` 19.2.3 and `@types/react` 19.2.x, as in the RN 0.86.3 template.
  - `react-native-reanimated` 4.7.2 (published 2026-11-17) and `react-native-worklets` 0.13.2 (published 2026-11-30). Both declare RN `0.86 - 0.88`. Worklets is a new dependency, approved on 2026-12-14.
  - `react-native-gesture-handler`, `react-native-screens`, `react-native-safe-area-context`, `react-native-svg`, `@react-native-async-storage/async-storage`, `@react-navigation/*` at the newest versions that support RN 0.86 and React 19, published at least 7 days ago.
  - `@testing-library/react-native` at the version that supports React 19.
  - `@react-native-community/cli`, `cli-platform-android`, `cli-platform-ios` and `cli-platform-apple` at 20.1.0, the version the RN 0.86.3 template uses. The template does not include `cli-platform-apple`; it is kept at 20.1.0 so all CLI packages share one version, and step 4 checks whether the build still needs it.
- Record the chosen versions in the pull request description.
- Tests: none. Proof: every chosen version is listed with its peer range.

### 3) Update `package.json` and `yarn.lock` (modify, tooling)

- Set the exact versions chosen in step 2 with `yarn add --exact` (or `-E`) and `yarn add -D -E` for dev packages. No `^`, `~` or ranges.
- Keep `packageManager` and `engines` as they are.
- Commit `yarn.lock` in the same change. `yarn install --frozen-lockfile` must pass.
- `babel.config.js` (modify, tooling): replace `react-native-reanimated/plugin` with the Worklets Babel plugin that Reanimated 4.7.2 requires. Check the installation guide in the installed `react-native-reanimated` and `react-native-worklets` READMEs before changing it.
- `jest.setup.js` and `jest.config.js` (modify only if needed, tooling): keep the AsyncStorage, Gesture Handler and Reanimated mocks, and update their paths only if the new versions moved them. Confirm each mock path exists with `glob` after the install.
- Tests: none. Proof: `yarn install --frozen-lockfile` passes and `package.json` has no range operators.

### 4) Regenerate the native projects (`android/`, `ios/`, modify, tooling)

- Create the RN 0.86.3 template in a temporary folder outside the repository, using the CLI 20.1.0 from step 2. Compare its `android/` and `ios/` with the project's folders.
- Keep the app identity: `com.miniwalletapp` on Android and `org.reactjs.native.example.MiniWalletApp` on iOS, the app name, the icons and the Info.plist permission text for contacts.
- Keep `ios/MiniWalletApp/ContactsModule.mm` and `ios/MiniWalletApp/ContactsModule.h` and their entries in the Xcode project. Confirm that the module is still linked.
- Take the Gradle wrapper, `build.gradle`, `gradle.properties` and SDK values from the template. Keep `newArchEnabled=true` and `hermesEnabled=true`.
- Take `ios/Podfile` from the template and remove the `IPHONEOS_DEPLOYMENT_TARGET` override and its comment. If the iOS build fails because of the deployment target, stop and report it instead of restoring the override.
- Run `pod install` in `ios/` so `Podfile.lock` matches. Do not commit `ios/Pods` or `ios/build`, which are generated and ignored.
- Tests: none. Proof: `yarn android` installs the debug app on the emulator and `yarn ios` installs it on the simulator, both from the current branch.

### 5) Fix breakages in `src/` without changing behavior (modify, presentation and tests)

- Run `yarn typecheck` and the Jest suites. Fix each failure at its cause in the file that fails. Expected areas: React 19 typing (implicit `children` is gone from `React.FC`, `useRef` needs an initial value), test queries and act helpers in `@testing-library/react-native`, and `react-test-renderer`.
- Do not add `@ts-ignore`, `@ts-expect-error`, skipped tests or deleted assertions (`.devin/rules/testing.md`, `.devin/rules/security.md`).
- Tests: no new behavior, so no new test. The existing unit, integration and BDD suites prove that behavior did not change. Each test count matches the baseline from step 1, unless a test was removed by a reviewed decision.

### 6) Run the app and the E2E gate (no file changes)

- Run `yarn start --reset-cache` and check that `http://localhost:8081/status` returns `packager-status:running`.
- Run the Android and iOS debug apps from the current branch.
- Run the E2E suites as `AGENTS.md` describes: seed the contacts (`./e2e/scripts/seed-contacts.sh android`, `./e2e/scripts/seed-contacts.sh ios <udid>`), then `yarn e2e:android` and `yarn e2e:ios`.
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
- [ ] `yarn e2e:android` and `yarn e2e:ios` exit with code 0 after seeding the contacts.

## Acceptance criteria

- [ ] `package.json` pins `react-native` to 0.86.3 and `react` to 19.2.3, with no range operators.
- [ ] Every `@react-native/*` package in `package.json` is at 0.86.3.
- [ ] `yarn install --frozen-lockfile` passes, so `yarn.lock` matches `package.json`.
- [ ] `@react-native-community/cli`, `cli-platform-android`, `cli-platform-ios` and `cli-platform-apple` are all at 21.1.2.
- [ ] `react-native-reanimated` is 4.7.2 and `react-native-worklets` is 0.13.2, both pinned exactly.
- [ ] `ios/Podfile` sets `IPHONEOS_DEPLOYMENT_TARGET` only on `_resources` Pods targets (deviation approved on 2026-12-14, see Decisions).
- [ ] `yarn start --reset-cache` starts with no error.
- [ ] The Android and iOS debug apps build and run from the current branch.
- [ ] `ios/MiniWalletApp/ContactsModule.mm` and `.h` remain in the project and the contacts flows pass in E2E.
- [ ] `yarn lint`, `yarn format:check`, `yarn typecheck`, `yarn test:unit`, `yarn test:integration`, `yarn test:bdd` and `yarn test --coverage` all pass.
- [ ] The test counts match the baseline from step 1. No test is skipped, deleted or weakened.
- [ ] No `@ts-ignore`, `@ts-expect-error` or `checkJs` exclusion is added.
- [ ] `yarn e2e:android` and `yarn e2e:ios` both exit with code 0.
- [ ] `.specs/tooling/react-native-0-86-upgrade.md` status is updated after implementation.

## Risks

- **Reanimated major version.** Reanimated 4 needs `react-native-worklets` and a Babel plugin change. Mitigation: step 3 checks the installation guide, and the E2E and unit suites run after the change.
- **React 19 breaks tests.** Test renderers and queries change between major versions. Mitigation: step 5 fixes the cause, and each test count is compared with the baseline.
- **Native regeneration can lose native edits.** Mitigation: step 4 compares against the template and keeps `ContactsModule` and the app identity.
- **Toolchain requirements rise.** RN 0.86 may need a newer Xcode and Android SDK. Mitigation: check the toolchain before step 4, and report any change to the user before installing.
- **Very new versions.** Packages published less than 7 days ago may be yanked. Mitigation: step 2 checks the publish date.

## Decisions (approved on 2026-12-14)

1. **Reanimated line.** Upgrade to `react-native-reanimated` 4.7.2 and add `react-native-worklets` 0.13.2 as a new dependency. Reanimated 3.17 is not kept, because it does not declare support for RN 0.86.
2. **CLI version.** Initially 20.1.0, the version the RN 0.86.3 template uses. Changed on 2026-12-14 to 21.1.2 for all `@react-native-community/cli*` packages: `cli-platform-apple` 20.1.0 always opens `Simulator.app`, which Xcode 27 removed in favor of Device Hub.
4. **AppDelegate.** `RCTAppDelegate` is deprecated in RN 0.86 and the legacy bridge path failed at runtime with `RCTEventEmitter.receiveEvent(). Module has not been registered as callable`. `ios/MiniWalletApp/AppDelegate.h` and `.mm` now use `RCTReactNativeFactory` in Objective-C, with the same file names so the Xcode project is unchanged. This was not in the approved plan.
5. **Metro package exports.** Metro 0.84 enables `unstable_enablePackageExports` by default. Zustand 5 then resolves `esm/middleware.mjs`, which contains `import.meta`, and Hermes fails with `'import.meta' is currently unsupported`. `metro.config.js` sets `unstable_enablePackageExports: false`, the RN 0.76 behavior. Every Zustand 5.0.x and 5.1.0 release contains the same file, so upgrading Zustand does not fix it.
3. **iOS deployment target.** Remove the `IPHONEOS_DEPLOYMENT_TARGET` override in `ios/Podfile`. If the build needs it, the change stops and is reported. Outcome: the build failed on `AsyncStorage-AsyncStorage_resources` (target 13.0). Approved on 2026-12-14: the override is restored to 15.1, scoped to the `_resources` Pods targets.
