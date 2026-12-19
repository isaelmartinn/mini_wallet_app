---
description: Language of code, documentation, commits and user-facing text
trigger: always_on
---

# Language

## English

- Code, identifiers, comments, file names and folder names.
- Test names and Gherkin keywords and steps.
- Technical documentation: `README.md`, `DECISIONS.md`, `AGENTS.md`, `AI_USAGE.md`, `docs/adr/`, `.specs/`, `.devin/rules/`, `.devin/skills/` and `.devin/agents/`.
- Commit messages, branch names, PR titles and PR bodies.

## Spanish

- Text the user sees in the app. It lives in the messages module of its context, never inline in a component.
- Test data may use Spanish names and copy, for example `Juan Pérez` or "Saldo insuficiente".
- Quoting Spanish UI copy inside an English document is allowed.

## Exceptions

- `.specs/mini_wallet_app_req.txt` is the challenge statement as received. It stays in Spanish.

## Scope

This rule covers files, code and commits. Replies to the user follow the language the user writes in.
