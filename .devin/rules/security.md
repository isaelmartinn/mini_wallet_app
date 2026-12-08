---
description: Security rules for secrets, personal data, logging and storage
trigger: always_on
---

# Security

- Never commit secrets, API keys, tokens or credentials. Use environment configuration that is not tracked by git.
- Never log tokens, passwords, session data, phone numbers, contact names or other personal data. Log error codes and context identifiers instead.
- Store the session through the infrastructure adapter for AsyncStorage. Do not write sensitive values to places outside the adapter.
- Validate and sanitize all external input at the domain boundary (value objects and use cases), not only in the UI.
- Do not disable TypeScript checks, ESLint rules or tests to make a change pass. Fix the cause or ask the user.
- Do not add code that bypasses authentication or authorization checks, even in mock adapters, unless the user explicitly asks for a mock behavior.
