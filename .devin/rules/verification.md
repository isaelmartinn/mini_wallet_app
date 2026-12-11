---
description: Before declaring a task complete, run the verify skill and do not claim success if it fails
trigger: always_on
---

# Verification

- Before telling the user a task is complete, or when the session is ending after code changes, invoke the `verify` skill.
- Changes that only touch `.specs/` or `docs/` do not require `verify`.
- Do not claim a task is done if `verify` reports a failure. Report the failure, what you tried, and what remains.
- Do not skip, delete or weaken tests or checks to get a green run.
- If a check cannot run in this environment, say so and give the exact command the user should run.
