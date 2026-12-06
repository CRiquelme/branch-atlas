#!/usr/bin/env bash
set -euo pipefail

pull_request_number="${1:-}"
if [[ ! "$pull_request_number" =~ ^[0-9]+$ ]]; then
  echo "A numeric pull request number is required." >&2
  exit 2
fi

pull_request_body="$(gh pr view "$pull_request_number" --json body --jq '.body')"
commit_sha="$(git rev-parse HEAD)"
duration_seconds="${CI_DURATION_SECONDS:-0}"
comment_body="$(printf 'SHA: %s\nResultado: VERDE\nDuración: %s s' "$commit_sha" "$duration_seconds")"

printf '%s\n%s\n' "$pull_request_body" "$comment_body" \
  | node scripts/check-private-patterns.mjs --stdin

gh pr comment "$pull_request_number" --body "$comment_body"
