# Mini Wallet App

A React Native mobile application for managing a personal wallet with TypeScript, React Navigation, and Zustand.

## Tech Stack

- **React Native** 0.76.5
- **TypeScript** 5.0.4
- **React Navigation** (Stack & Bottom Tabs)
- **Zustand** (State Management)
- **Lucide React Native** (Icons)
- **Jest** & **React Native Testing Library** (Testing)

## Package Manager

This project uses **Yarn** as the package manager.

## Project Structure

```
src/
  App.tsx       # Entry point
  assets/       # Images, fonts, and static resources
  contexts/     # Bounded contexts (hexagonal + DDD)
    authentication/
    contacts/
    transactions/
    wallet/
  shared/       # Code shared across contexts
    domain/         # Result, shared domain errors
    infrastructure/ # Shared mock data
    presentation/   # Components, theme, currency, navigation types
  core/         # Composition root
    di/             # Providers and the DI container
    navigation/     # Navigators
```

## Getting Started

### Prerequisites

- Node.js >= 18
- Yarn 1.22+
- Xcode (for iOS development)
- Android Studio (for Android development)

### Installation

```bash
# Install dependencies
yarn install

# Install iOS pods (macOS only)
cd ios && pod install && cd ..
```

### Running the App

```bash
# Start Metro bundler
yarn start

# Run on iOS
yarn ios

# Run on Android
yarn android
```

### Testing

```bash
# Run tests
yarn test

# Run tests in watch mode
yarn test --watch

# Run tests with coverage
yarn test --coverage
```

### Code Quality

```bash
# Run ESLint
yarn lint

# Run ESLint and auto-fix issues
yarn lint:fix

# Format code with Prettier
yarn format

# Check code formatting without modifying files
yarn format:check
```

<<<<<<< HEAD
=======
## Features

### ✅ Plan 02: Authentication & Session (Completed)

- **Login Screen**: Modern UI with email/phone validation
- **Session Persistence**: AsyncStorage integration via Zustand persist
- **Navigation Guard**: Conditional rendering (AuthStack vs AppStack)
- **Mock Authentication**: Simulated API with validation
- **Error Handling**: Inline validation feedback
- **Logout Functionality**: Clear session and redirect

### ✅ Plan 03: Wallet Core - Balance & History (Completed)

- **Balance Card**: Apple Wallet-style display with MXN formatting
- **Transaction List**: FlatList with pull-to-refresh and virtualización
- **Transaction Items**: Visual icons, relative dates, status badges
- **State Management**: walletStore with Zustand (loading, error, empty states)
- **Mock API**: Realistic network simulation with 10 diverse transactions
- **Custom Hook**: `useWallet` for clean UI/logic separation
- **Tests**: Unit tests live next to each module
- **Performance**: Optimized with FlatList, prevented duplicate calls

**Quick Start**: `./scripts/verify-wallet.sh`

### ✅ Infrastructure

- TypeScript strict mode (no `any` allowed)
- Path aliases (`@contexts/`, `@shared/`, `@core/`) configured in Babel and TypeScript
- Feature-based architecture
- Centralized theme system
- Reusable components (Input, Button, BalanceCard, TransactionItem, TransactionList)
- Development rules documented in `AGENTS.md` and `.devin/rules/`
- Automated testing with Jest & React Native Testing Library

### ✅ Plan 05: Native Contacts Module (Completed)

- **Custom Native Module**: Legacy Bridge implementation for iOS & Android
- **Contact Picker**: Modal with search, FlatList optimization, avatar initials
- **Permission Handling**: Runtime permission requests with graceful fallback
- **Service Layer**: `ContactsService` abstraction over NativeModules
- **Custom Hook**: `useContacts` for state management (contacts, loading, error, permissions)
- **Fallback Support**: Manual input always available if permission denied
- **Performance**: Limited to 100 contacts, local search, deduplication
- **Tests**: Unit tests for service and hook with mocked NativeModules
- **Documentation**: Complete setup guide in `NATIVE_MODULE_SETUP.md`

**⚠️ iOS Setup Required**: See `NATIVE_MODULE_SETUP.md` for Xcode configuration

### 🚧 Upcoming Features

- Plan 04: Transaction Flow & Validations (In Progress)

>>>>>>> 539c6f1 (docs(rules): replace .ai rules with devin rules and testing rule)
## Development

### Architecture

The app follows **hexagonal architecture** with **Domain-Driven Design**. Each bounded context lives in `src/contexts/<context>/` and has four layers:

```
contexts/<context>/
  domain/          # Entities, value objects, domain errors, repository ports
  application/     # Use cases: orchestrate domain objects and call ports
  infrastructure/  # Adapters that implement ports (mock APIs, native modules, storage)
  presentation/    # Screens, components, hooks and Zustand stores
```

Dependencies point inward: `presentation` and `infrastructure` depend on `application`, which depends on `domain`. Shared code lives in `shared/`, and dependency wiring lives only in `core/di/`.

The contexts are `authentication`, `contacts`, `wallet` and `transactions`. See [ADR 0001](docs/adr/0001-hexagonal-ddd-architecture.md) and [ADR 0002](docs/adr/0002-use-case-input-and-output-contract.md) for the decisions behind this structure.

**Benefits**:
- Scalability: Contexts grow independently
- Testability: Business rules are tested without rendering components
- Replaceability: Adapters can change without touching use cases

### Development Rules

All code must follow the rules in `AGENTS.md` and `.devin/rules/`:
- ❌ No `any` types
- ❌ No inline styles
- ❌ No relative paths
- ✅ Use `@contexts/`, `@shared/` and `@core/` aliases
- ✅ StyleSheet.create() in `.styles.ts` files
- ✅ Validations in services/hooks, not just UI
- ✅ Props typed with interfaces

### Theme

Centralized in `src/shared/presentation/theme/Theme.ts`:
- **Colors**: primary, secondary, success, error, backgrounds, text
- **Spacing**: xs (4) → xxl (48)
- **Typography**: h1-h4, body, caption, button
- **Border Radius**: sm → full
- **Shadows**: sm, md, lg

### Mock Data

#### Test Users

Each user has a different balance to test various scenarios:

| User | Email | Phone | Balance |
|---------|-------|----------|---------|
| **Juan Pérez** | `juan@example.com` | `+52 55 1234 5678` | **$5,835.01** |
| **María García** | `maria@example.com` | `+52 55 8765 4321` | **$12,500.00** |
| **Carlos López** | `carlos@example.com` | `+52 55 5555 5555` | **$7,500.50** |

**Demo User**: If you log in with any other valid email or phone number, a demo user will be created with a balance of **$10,000.00**.

**Note**: Balances are stored internally in cents for precision and converted to pesos for the UI.

### Time Invested

This project required all Friday afternoon, a few hours on Saturday night, Sunday afternoon, and Monday afternoon to fine-tune the details.
