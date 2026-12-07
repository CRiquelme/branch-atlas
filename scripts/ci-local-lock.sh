#!/usr/bin/env bash
set -euo pipefail
if [[ "${CI_LOCAL_TEST_SKIP_LOCK:-}" != "1" ]]; then
  remote_url="$(git config --get remote.origin.url || git rev-parse --show-toplevel)"
  lock_key="$(printf '%s' "$remote_url" | sha256sum | cut -c1-16)"
  ci_lock="${TMPDIR:-/tmp}/branchatlas-ci-local-$lock_key.lock"
  exec 9>"$ci_lock"
  flock 9
fi
