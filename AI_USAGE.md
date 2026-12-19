# AI Usage

This document answers the three questions of the challenge: which AI tools I used and where, what I accepted and what I corrected or rejected, and which decisions were mine. It also explains how the agent is configured (rules, skills and a personal preferences file), because that configuration is part of how the AI was used.

## 1. Tools and where they were used

| Tool | Used for | Where it shows in the project |
| --- | --- | --- |
| Claude, through Devin (terminal agent) | Writing code and tests, writing specs, running checks, code review | `src/`, `.specs/`, `.devin/`, unit, integration and BDD tests, and the docs |
| Stitch | Visual design of the 12 wallet screens (light theme) | `src/shared/presentation/theme/Theme.ts`, the screen layouts and `.specs/stitch-redesign.md` |

The agent is configured with three kinds of files in `.devin/`:

- **Rules** (`.devin/rules/`): always-on constraints for code style, architecture, dependencies, error handling, security, testing, verification and language.
- **Skills** (`.devin/skills/`): repeatable workflows. See section 6.
- **Subagents** (`.devin/agents/`): `code-reviewer` checks changes against the architecture decision record, and `researcher` answers read-only questions about the codebase.

`AGENTS.md` is the entry point for the agent. It lists the source of truth, the commands and the skills.

## 2. Workflow

1. I describe the feature or the bug to the agent.
2. The agent writes a spec in `.specs/` with the `create-spec` skill.
3. I review the spec. I adjust it or reject it.
4. The agent implements the approved spec with the `implement-spec` skill. For each behavior it writes the failing test first (`tdd` skill).
5. The `verify` skill runs lint, tests, format, typecheck and a code review. The review can raise points that I check by hand.
6. The agent writes the commits with the `commit` skill, following the commitlint rules in `commitlint.config.js`.
7. I open the pull request with the `pr` skill. The Maestro E2E flows run locally on a simulator or an emulator, to confirm that nothing broke. E2E does not run in CI.
8. I check that all tests pass and that CI is green, then I merge.

## 3. What I accepted directly

- The folder structure of components and hooks, with one folder per module and a `.styles.ts` file next to each component.
- Zustand stores per domain, with `persist` only for the session.
- Typed navigation with React Navigation.
- Unit test structure with `describe` and `it`, and mocks of services and stores.
- A mock API with simulated delays and typed responses.

## 4. What I corrected or rejected

Each of these corrections is now a rule, so the agent follows it in every task:

1. **`__tests__` folders.** The agent created them. I rejected them. Tests now sit next to the module they test (`testing.md`).
2. **Inline styles.** I rejected them. Styles live in `StyleSheet.create()` in a `.styles.ts` file, and design values come from the theme (`code-style.md`).
3. **The `any` type.** I rejected it. The code uses specific types, interfaces or `unknown` (`code-style.md`).
4. **Deep relative imports** such as `../../components/Button`. I rejected them. The code uses the `@contexts/`, `@shared/` and `@core/` aliases (`code-style.md`).
5. **Version ranges** (`^` or `~`) in `package.json`. I rejected them. Dependencies are pinned to exact versions (`dependencies.md`).
6. **Adding a package without asking.** The Stitch redesign needed a way to load custom fonts. The agent proposed an asset-linker package. I did not allow it without approval, so the fonts are linked directly in the iOS and Android projects (`.specs/stitch-redesign.md`, deviations).
7. **Stitch copy and layout.** Some screens kept the copy and the layout of the design, and a few deviations were kept on purpose: the amount screen uses the native cursor instead of a decorative bar, and the back button keeps the platform chevron (`.specs/stitch-redesign.md`, deviations).

## 5. Decisions I made, not the AI

These decisions are explained in `DECISIONS.md`. The main ones:

- **Stack.** React Native with TypeScript, Zustand instead of Redux or Context, React Navigation, Jest with React Native Testing Library, and Cucumber for business scenarios.
- **Architecture.** Hexagonal architecture with DDD, split into four bounded contexts: `authentication`, `contacts`, `wallet` and `transactions`. Dependency injection is manual, with no DI library.
- **Money.** Amounts are integer cents in a `Money` value object. There are no floats for money.
- **Business rules.** A transfer is capped at $12,000 MXN. The check lives in the domain service, not in the UI. The inactivity timeout is 60 seconds.
- **Login.** Only the three test users can log in. Balances and transactions are in memory.
- **Mock outcomes.** Transfers succeed 60% of the time, and fail with insufficient funds (10%), network error (15%), timeout (10%) or unknown error (5%). A debug-only control forces any outcome, so each error path can be tested.
- **Contacts.** A native module written in Objective-C and Kotlin. I chose TurboModules over the legacy bridge and Nitro Modules, because TurboModules are part of React Native and add no dependency. The spec `05_native_contacts_module.md` recommended TurboModules too, and it offered the legacy bridge only as a fallback.
- **Stitch.** Stitch is the visual source of truth. The redesign changes only the visuals and the layout. Business rules, flows and validations stay the same. Copy and the timeout screen follow the design.
- **Process.** Test-driven development for every behavior change. No new dependency without asking me. Spec-driven work, where I review every spec before implementation.

## 6. Skills and their references

The agent has these skills in `.devin/skills/`:

| Skill | Purpose | References |
| --- | --- | --- |
| `tdd` | Failing test first, for any behavior change | none |
| `domain-model` | Value objects, entities, domain errors and domain services | 4 files, one per module type |
| `use-case` | Use cases and their ports | none |
| `infrastructure-adapter` | Adapters that implement the ports | none |
| `presentation-state` | Zustand stores and hooks | 2 files, one per module type |
| `screen-component` | Components and screens | none |
| `di-wiring` | Providers and new bounded contexts | 2 files, one per case |
| `bdd-feature` | Gherkin scenarios and step definitions | 3 files, one per layer |
| `add-dependency` | Add a package after asking me | none |
| `docs-sync` | Update the docs after a change | none |
| `create-spec`, `implement-spec` | Write a spec and implement an approved one | none |
| `branch`, `commit`, `pr` | Git workflow | none |
| `verify` | Checks and code review before saying the work is done | none |

### Why some skills use a `references/` folder

Only the skills that cover several cases with different rules have a `references/` folder:

- `domain-model`, `presentation-state` and `di-wiring` cover several module types with different rules. Each type has its own reference file.
- `use-case`, `infrastructure-adapter` and `screen-component` cover one module type each. Their rules fit in their `SKILL.md`, so they have no references folder.
- `bdd-feature` writes features in three layers. A domain entity feature calls the entity directly, a domain service feature calls the service, and a use case feature uses scripted fakes for the ports. The steps and the assertions differ, so each layer has its own reference.

The reasons for this structure are:

1. **Context size.** The agent reads `SKILL.md` first, which holds the workflow and a table that says which reference to open. It then reads only the reference it needs. A single file with every rule would load every rule for every task.
2. **Focus.** Each reference covers one module type or one layer, so the rules and examples are close to the code they describe.
3. **Maintenance.** A rule changes in one file. A reviewer can see which rule applies to which module.
4. **Review.** The structure makes the skill's logic visible: the entry point, the decision table and the rules per case.

The table in `SKILL.md` is a convention, not a guarantee. The agent must follow it, and I review the result like any other change.

## 7. AGENTS.local.md

`AGENTS.local.md` is my personal instruction file for the agent. It is listed in `.gitignore`, so it is not in the repository and it is not a project rule.

- **Content.** It asks for short answers: a few lines, a list only when it helps, and details only when I ask for them.
- **Effect.** It changes how the agent writes its replies in the terminal. It does not change the code, the tests or the documentation rules. Those are shared by the team and stay in `AGENTS.md` and `.devin/rules/`.
- **Why it is separate.** A personal preference should not change the standards of the repository, and the repository should not depend on one person's preferences.

## 8. Verification

AI output is checked before it is merged, with the same gates as any human change: lint, format, typecheck, unit, integration and BDD tests, the architecture rules (`yarn arch:check`), the commit messages, and the CI pipeline. The E2E flows run locally before each pull request.
