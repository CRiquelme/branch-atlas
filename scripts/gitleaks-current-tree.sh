#!/usr/bin/env bash
set -euo pipefail
repo_root="$(git rev-parse --show-toplevel)"
temp_root="$(mktemp -d "${TMPDIR:-/tmp}/branchatlas-gitleaks.XXXXXX")"
trap 'rm -rf "$temp_root"' EXIT

while IFS= read -r -d '' path; do
  [[ "$path" == ".gitleaks.toml" ]] && continue
  [[ -f "$repo_root/$path" ]] || continue
  mkdir -p "$temp_root/$(dirname "$path")"
  cp -- "$repo_root/$path" "$temp_root/$path"
done < <(git -C "$repo_root" ls-files --cached --others --exclude-standard -z)

gitleaks dir --config "$repo_root/.gitleaks.toml" --redact "$temp_root"
