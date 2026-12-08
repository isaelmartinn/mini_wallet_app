#!/bin/sh
# Stop hook: asks the agent to run the verify skill when source code changed.
# Stop fires every time the agent finishes a turn, so the hook exits early
# when there is nothing to verify and when it already asked once (stop_hook_active).

input=$(cat)

case "$input" in
  *'"stop_hook_active":true'* | *'"stop_hook_active": true'*) exit 0 ;;
esac

cd "$DEVIN_PROJECT_DIR" || exit 0

if [ -z "$(git status --porcelain -- src docs .devin)" ]; then
  exit 0
fi

printf '%s\n' '{"decision":"block","reason":"Source files changed in this session. Invoke the verify skill (lint, tests, format, type check and code-reviewer) before finishing, and report the result."}'
