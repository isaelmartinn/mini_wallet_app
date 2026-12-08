---
description: Dependency management with exact versions and approval before adding packages
trigger: always_on
---

# Dependencies

- Use Yarn (`packageManager` is `yarn@1.22.22`). Do not use npm or pnpm to change dependencies.
- Pin exact versions in `package.json`: no `^`, `~`, `*`, `latest` or open ranges. Use `yarn add --exact <pkg>` or `yarn add -E`.
- Before adding a dependency, check that the project does not already solve the problem with an existing library.
- Ask the user before adding a new dependency. Explain why it is needed and what alternatives exist.
- Prefer versions published at least 7 days ago.
- Do not add a DI library. Dependency injection is manual, as defined in `hexagonal-architecture.md`.
- Keep `yarn.lock` in sync with `package.json` in the same change.
