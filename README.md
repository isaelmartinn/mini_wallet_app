# Mini Wallet App

A React Native app for a personal wallet. A user logs in with a test account, checks the balance and transaction history, and sends money to a contact.

The app is written in TypeScript and organized with hexagonal architecture and Domain-Driven Design. UI strings are in Spanish; code, comments and documentation are in English.

## Tech Stack

| Area                          | Library                                                                                                    | Version                       |
| ----------------------------- | ---------------------------------------------------------------------------------------------------------- | ----------------------------- |
| Runtime                       | React Native                                                                                               | 0.89.1                        |
| UI                            | React                                                                                                      | 19.3.1                        |
| Language                      | TypeScript                                                                                                 | 5.9.3                         |
| Navigation                    | `@react-navigation/native`, `stack`, `bottom-tabs`, `drawer`                                               | 7.5.3, 7.12.3, 7.22.1, 7.14.6 |
| State                         | Zustand (with `persist`)                                                                                   | 5.0.2                         |
| Session storage               | `@react-native-async-storage/async-storage`                                                                | 3.1.1                         |
| Keyboard                      | `react-native-keyboard-controller`                                                                         | 1.25.0                        |
| Safe area                     | `react-native-safe-area-context`                                                                           | 5.11.1                        |
| Screens, gestures, animations | `react-native-screens`, `react-native-gesture-handler`, `react-native-reanimated`, `react-native-worklets` | 4.31.0, 3.5.1, 4.8.1, 0.14.1  |
| Icons and SVG                 | `lucide-react-native`, `react-native-svg`                                                                  | 1.88.0, 15.16.2               |
| Unit and integration tests    | Jest, React Native Testing Library                                                                         | 29.7.0, 13.3.3                |
| BDD tests                     | Cucumber                                                                                                   | 13.3.0                        |
| E2E tests                     | Maestro (CLI, not an npm dependency)                                                                       | -                             |
| Lint, format, commits         | ESLint, Prettier, commitlint, lefthook                                                                     | 8.19.0, 2.8.8, 20.5.3, 2.2.4  |

All dependencies are pinned to exact versions.

## Requirements

- Node.js 24.22.1 (pinned in `.nvmrc`)
- Yarn 1.22.22 (`packageManager` in `package.json`). Do not use npm or pnpm to change dependencies.
- Xcode with an iOS simulator (verified with Xcode 27.2 and an iPhone 17 Pro simulator)
- Android Studio with an emulator (verified with `emulator-5554`)
- For E2E only: Maestro CLI and Java 17+

## Getting Started

```bash
# Install JavaScript dependencies
yarn install

# Install iOS pods (macOS only)
cd ios && pod install && cd ..

# Start Metro (keep it running)
yarn start

# In another terminal
yarn ios       # iOS simulator
yarn android   # Android emulator
```

## Scripts

| Command                                        | What it does                                              |
| ---------------------------------------------- | --------------------------------------------------------- |
| `yarn start`                                   | Starts the Metro bundler                                  |
| `yarn ios` / `yarn android`                    | Builds and runs the app on a simulator or emulator        |
| `yarn test`                                    | Runs Jest, then the Cucumber BDD scenarios (`posttest`)   |
| `yarn test:unit`                               | Runs unit tests only                                      |
| `yarn test:integration`                        | Runs integration tests (`*.integration.test.tsx`)         |
| `yarn test:bdd`                                | Runs the Cucumber scenarios                               |
| `yarn test --coverage`                         | Runs the tests and reports coverage                       |
| `yarn lint` / `yarn lint:fix`                  | Runs ESLint, with or without auto-fix                     |
| `yarn format` / `yarn format:check`            | Formats the code with Prettier, or checks the format only |
| `yarn typecheck`                               | Runs `tsc` for the app and the tooling configuration      |
| `yarn commitlint --from origin/main --to HEAD` | Checks the commit messages of a range                     |
| `yarn e2e:android` / `yarn e2e:ios`            | Runs the Maestro flows (local only, not run in CI)        |

## E2E Tests

The Maestro flows live in `e2e/`:

- `login-and-logout.yaml`
- `login-unregistered-user.yaml`
- `permission-denied.yaml`
- `send-money-success.yaml`
- `send-money-with-contacts.yaml`
- `session-persists.yaml`
- `transfer-above-balance.yaml`
- `transfer-above-transfer-limit.yaml`
- `transfer-result-insufficient-funds.yaml`
- `transfer-result-network-error.yaml`
- `transfer-result-timeout.yaml`
- `transfer-result-unknown-error.yaml`

The `transfer-result-*` flows force each transaction outcome with the debug picker. The `subflows/` folder holds the shared login steps and the manual transfer up to the confirmation.

To run them:

1. Install the Maestro CLI: `curl -fsSL https://get.maestro.mobile.dev | bash` (Java 17+ required).
2. Install a debug build on a simulator or emulator and keep Metro running.
3. Seed the contact used by the flows:
   - Android: `./e2e/scripts/seed-contacts.sh android`
   - iOS: `./e2e/scripts/seed-contacts.sh ios <udid>`. This script shuts the simulator down, edits its AddressBook database and boots it again.
4. Run `yarn e2e:android` or `yarn e2e:ios`. If more than one device is running, use `maestro test --device <id> ...`.

Bundle IDs: Android `com.miniwalletapp`, iOS `org.reactjs.native.example.MiniWalletApp`.

## Test Users

Only these users can log in. Use the email or the phone number:

| User             | Email                | Phone              | Balance        |
| ---------------- | -------------------- | ------------------ | -------------- |
| **Juan Pérez**   | `juan@example.com`   | `+52 55 1234 5678` | **$5,835.01**  |
| **María García** | `maria@example.com`  | `+52 55 8765 4321` | **$20,000.00** |
| **Carlos López** | `carlos@example.com` | `+52 55 5555 5555` | **$7,500.50**  |

Any other email or phone is rejected with "Credenciales inválidas". Balances are stored in cents and converted to pesos for the UI.

## Features

### Authentication

- Login with an email or a phone number. The `Email`, `PhoneNumber` and `Identifier` value objects validate the input.
- The session is persisted with Zustand `persist` through an AsyncStorage adapter, so it survives app restarts.
- A navigation guard shows the auth stack or the app stack depending on the session.
- Logout clears the session and resets the wallet and transaction state.

### Wallet

- Home screen with a balance card that shows the amount in pesos.
- Transaction history in a `FlatList`, with pull-to-refresh and retry after an error.
- Loading, error and empty states.

### Send Money

The flow goes Amount, then Recipient, then Summary, then Result:

- **Amount**: the amount is validated while the user types. An amount above the available balance shows "Saldo insuficiente" inline and disables "Continuar". Non-positive amounts are rejected. Each transfer is capped at $12,000.00, and larger amounts show a limit message.
- **Recipient**: the user picks a contact from the device or types the name and the phone number manually. Names need at least 3 characters and phone numbers 10 digits.
- **Summary** and **Result**: show the outcome of the transaction. Failures show a message and offer a retry.
- **Timeout**: after 60 seconds of inactivity the flow goes to the timeout screen.

### Contacts

- Reads the device contacts through the `ContactsModule` TurboModule. Its typed spec is `src/contexts/contacts/infrastructure/native/NativeContacts/NativeContacts.ts`. The native code is `ios/MiniWalletApp/ContactsModule.mm` and `android/app/src/main/java/com/miniwalletapp/contacts/ContactsModule.kt`.
- Requests the contacts permission at runtime. If the permission is denied, the user gets a link to device settings and can always enter the recipient manually.

### Development-only tools

- In development builds (`__DEV__`), the login screen can show a debug picker that forces the outcome of the next mock transaction (success, insufficient funds, network error, timeout or unknown). It is not included in release builds.

## Mock Behavior

The backend is simulated. There is no real API yet.

- Login waits 1.5 seconds and checks the test users in `MOCK_USERS`. There are no passwords or tokens.
- Balances and transactions are kept in memory. They reset to the initial values when the app restarts.
- Transactions are random: 60% succeed, 10% fail with insufficient funds, 15% with a network error, 10% time out and 5% fail with an unknown error.

## Architecture

The app follows **hexagonal architecture** with **Domain-Driven Design**. Each bounded context lives in `src/contexts/<context>/` and has four layers:

```
contexts/<context>/
  domain/          Entities, value objects, domain services, domain errors, repository ports
  application/     Use cases: orchestrate domain objects and call ports
  infrastructure/  Adapters that implement ports (mock APIs, native modules, AsyncStorage)
  presentation/    Screens, components, hooks, messages and Zustand stores (UI state only)
```

The project has four contexts:

| Context          | Responsibility                           |
| ---------------- | ---------------------------------------- |
| `authentication` | Login, logout, session persistence       |
| `contacts`       | Device contacts, permission and settings |
| `wallet`         | Balance, transaction history, debits     |
| `transactions`   | Send-money flow and its validations      |

### Project layout

```
src/
  App.tsx                 Entry point
  contexts/               Bounded contexts (see above)
  shared/
    domain/               Result, DomainError, Money and other shared value objects
    infrastructure/       Mock users (MOCK_USERS)
    presentation/         Button, Input, Skeleton, theme, currency format, navigation types
  core/
    di/                   Providers per context and container.ts (composition root)
    navigation/           RootNavigator, AuthStack, AppStack, drawer, useLogout
    flows/                Integration tests that cross contexts
    testing/              Test helpers (seed session, load wallet data, mock contacts)
    debug/                Development-only forced transaction outcome
```

### Dependency rules

- `domain` imports nothing from other layers, React, React Native, Zustand or any library.
- `application` imports only from `domain` and `shared`.
- `infrastructure` implements the `domain` ports. It must not import `presentation`.
- `presentation` uses use cases from the composition root. It never builds adapters or calls APIs, native modules or AsyncStorage directly.
- A context reads another context only through its use cases or its published types (`index.ts`).

### Ports, adapters and dependency injection

- Ports are interfaces in `domain/repositories/`, for example `IContactsRepository`.
- Adapters in `infrastructure/` implement them, for example `NativeContactsRepository`.
- Use cases receive their ports through the constructor.
- Dependency injection is manual. Each context has a provider in `src/core/di/providers/`, and `src/core/di/container.ts` exposes the instances. The project does not use a DI library.

### Error handling

- Use cases return a `Result<T>` from `@shared/domain` instead of throwing for expected failures.
- Infrastructure adapters catch every failure and map it to `Result.fail` with a typed error.
- Hooks map the result to UI states: `loading`, `error`, `success` or `empty`.

### Business rules

- Money is stored as integer cents in the `Money` value object. Floating-point numbers are not used for amounts.
- Simple validations live in value objects. Invariants of one entity live in the entity. Rules across several entities live in domain services. Sequencing and port calls live in use cases.

### Naming and conventions

- Module folders have the exact name of the module: `Name/Name.ts(x)`, with the test next to it as `Name/Name.test.ts(x)`.
- Components have a `Name.styles.ts` file with `StyleSheet.create()`. Inline styles are not used.
- Imports use the `@contexts/`, `@shared/` and `@core/` aliases. Relative imports do not go up more than one directory.
- The `any` type is not used.
- The legacy folders (`src/features/`, `src/store/`, `src/api/`, `src/services/`, `src/hooks/`) were removed and must not be recreated.

The full rules are in `AGENTS.md` and `.devin/rules/`.

## Native Module Architecture

The contacts module can use the legacy bridge (`NativeModules`), TurboModules or Nitro Modules. The app uses **TurboModules**.

| Option                          | Typed interface                                                  | Extra dependency         | Fit for this app                       |
| ------------------------------- | ---------------------------------------------------------------- | ------------------------ | -------------------------------------- |
| Legacy bridge (`NativeModules`) | No. The contract is written by hand and checked only at runtime  | No                       | Rejected. Deprecated in React Native   |
| TurboModule                     | Yes. Codegen builds the native interfaces from a TypeScript spec | No. Part of React Native | **Chosen**                             |
| Nitro Modules                   | Yes. C++ HybridObjects declared in a spec                        | Yes. Third-party library | Works, but more than this module needs |

Why TurboModules:

- The app already runs the New Architecture (`newArchEnabled=true` on Android), so TurboModules need no migration.
- The spec is `src/contexts/contacts/infrastructure/native/NativeContacts/NativeContacts.ts`. Codegen generates the iOS and Android interfaces from it, so a signature mismatch fails the native build.
- It adds no dependency. The project asks before adding one, and this module does not need one.
- Nitro's strengths are synchronous calls, C++ code shared across platforms and high call rates. This module makes two async calls per flow and returns at most 100 contacts, so those strengths do not apply.

I would choose Nitro if the app needed synchronous native calls, shared C++ logic or many calls per second. The cost of TurboModules is that each platform keeps its own native code, and the module is registered by hand in the Android package and the iOS module provider.

## Testing

| Level       | Tool          | Location                                                                                   | Scope                                                                              |
| ----------- | ------------- | ------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------- |
| Unit        | Jest          | Next to the module                                                                         | Value objects, entities, services, use cases, hooks, stores, adapters, components  |
| Integration | Jest and RNTL | `*.integration.test.tsx` next to the screen, and `src/core/flows/` for cross-context flows | Screens with the real DI container and mocked native modules or APIs               |
| BDD         | Cucumber      | `Name.feature` next to the module, steps in `Name.spec.ts`                                 | Business rules visible through use cases (transactions, wallet and authentication) |
| Native      | XCTest, JUnit | `ios/MiniWalletAppTests/`, `android/app/src/test/`                                         | Contacts mapping logic on iOS and Android                                          |
| E2E         | Maestro       | `e2e/`                                                                                     | Flows on a device or emulator (local only)                                         |

Mocks replace ports, stores and native modules, never the module under test.

### Coverage

Measured with `yarn test --coverage` on 2026-12-18, over `src/`. The numbers come from Jest only, so the Cucumber scenarios are not counted.

| Metric     | Covered / Total | Percent |
| ---------- | --------------- | ------- |
| Statements | 1062 / 1081     | 98.24%  |
| Branches   | 441 / 474       | 93.03%  |
| Functions  | 359 / 365       | 98.35%  |
| Lines      | 1025 / 1043     | 98.27%  |

The project sets no numeric minimum. The report is written to `coverage/`, which is not tracked by git.

## CI

The GitHub Actions workflow in `.github/workflows/ci.yml` runs on pull requests and on pushes to `main`:

- `quality`: lint, format check, typecheck and commit messages (pull requests only)
- `workflows`: actionlint
- `test`: unit, integration and BDD tests, with coverage upload

Dependabot keeps the pinned action SHAs up to date. E2E tests do not run in CI.

## Documentation

- `docs/adr/0001-hexagonal-ddd-architecture.md`: architecture decision
- `docs/adr/0002-use-case-input-and-output-contract.md`: use case input and output contract
- `AGENTS.md` and `.devin/rules/`: project rules for code, architecture, testing and security
- `.specs/`: task specs. `app-development/` holds the feature plans, `hexagonal-ddd/` the migration phases, and `testing/`, `tooling/` and `authentication/` the specs for those areas
- `AI_USAGE.md`: how AI tools were used in this project

## Limitations

- **Mock backend**: there is no real authentication, no passwords or tokens, and no real money movement.
- **Test users only**: only the three users in `MOCK_USERS` can log in.
- **In-memory data**: balances and transactions reset when the app restarts. Only the session persists.
- **Random mock outcomes**: about 40% of the transfers fail on purpose, so the error paths can be tested without a backend.
- **Native contacts**: contact reading requires the `ContactsModule` TurboModule. The iOS app needs the contacts usage description in `Info.plist`, which is already configured.
- **E2E**: the Maestro flows run locally only and need a seeded contact.
- **BDD coverage**: six `.feature` files cover the business rules of transactions, wallet and authentication. Contacts has none, because its use cases only delegate to a port. Most behavior is still covered by unit and integration tests.
