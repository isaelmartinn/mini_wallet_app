---
name: docs-sync
description: Keep README.md, DECISIONS.md, AI_USAGE.md and AGENTS.md consistent with the code after a change. Maps each kind of change to the sections that describe it, edits only those sections, and checks every fact against the repo.
allowed-tools:
  - read
  - grep
  - glob
  - exec
  - edit
permissions:
  allow:
    - Exec(git status)
    - Exec(git diff)
    - Exec(git log)
    - Exec(git show)
    - Exec(yarn test --coverage)
    - Exec(yarn test:unit)
  deny:
    - Exec(git commit)
    - Exec(git push)
    - Exec(git reset)
    - Exec(git checkout)
    - Exec(yarn add)
    - Exec(yarn remove)
triggers:
  - user
  - model
---

Update the documentation that describes a change, and nothing else. Every number, version, command and path you write must match the repo.

## 1. Find what changed

- Run `git status --short` and `git diff --stat` for uncommitted work, or `git log --oneline <base>..HEAD` for a branch.
- Read the diff of the files that matter, not the whole history.

## 2. Map the change to sections

| Change | Update |
| --- | --- |
| Dependency added, removed or upgraded | `README.md`: Tech Stack table, Requirements if the runtime changed |
| Script added or renamed in `package.json` | `README.md`: Scripts table. `AGENTS.md`: Commands |
| Screen, flow or business rule added or changed | `README.md`: Features. `DECISIONS.md`: section 2 (where the rule lives) and section 4 (edge cases) |
| Context or layer added or moved | `README.md`: Architecture and Project layout. `DECISIONS.md`: section 1 |
| Native module changed | `README.md`: Native Module Architecture and Limitations |
| Tests or coverage changed | `README.md`: Testing and Coverage. Run `yarn test --coverage` and copy the numbers and the date |
| Mock behavior changed | `README.md`: Mock Behavior and Limitations |
| Architecture decision taken | A new ADR in `docs/adr/` with the next number, linked from `README.md` Documentation |
| CI or workflow changed | `README.md`: CI. `AGENTS.md`: CI |
| AI tools or workflow changed | `AI_USAGE.md` |

If a change matches no row, say so and do not edit.

## 3. Edit the existing sections

- Change only the lines that describe the change. Keep the structure, the tables and the tone of each file.
- Technical docs are in English. Spanish UI strings may appear in quotes, as they already do.
- Do not create a new doc file. The only new file allowed is an ADR, and only for a decision the user has taken.
- Do not copy content from `.specs/`. Specs are task plans, not references (`AGENTS.md`).
- Do not add personal data (names, phone numbers, session details) beyond the mock test users already listed in `README.md`.
- Do not add comments to code while editing docs.

## 4. Check the facts

- Versions: compare the Tech Stack table with `package.json`.
- Scripts: compare the Scripts table with the `scripts` block of `package.json`.
- Paths: confirm each file path you mention exists (`fd` or the read tool).
- Numbers: copy them from the command output, never estimate them.

## 5. Report

List each file and section you changed, the fact you checked, and any row of the table that did not apply. Docs-only changes do not require the `verify` skill. Do not commit.
