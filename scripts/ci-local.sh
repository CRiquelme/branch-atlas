#!/usr/bin/env bash
set -euo pipefail
source scripts/ci-local-lock.sh
requested_api_port="${API_PORT:-}"
requested_web_port="${WEB_PORT:-}"
api_port="${API_PORT:-3201}"
web_port="${WEB_PORT:-5273}"
playwright_image="mcr.microsoft.com/playwright:v1.65.2-noble@sha256:d25b33f3d4d72b7cdc149823ebe8ced8df5d9cd2ceb543cfc92e1bfac071d2e5"
export API_PORT="$api_port" WEB_PORT="$web_port"
pnpm format:check
gitleaks git --config .gitleaks.toml --redact --log-opts="origin/main..HEAD"
bash scripts/gitleaks-current-tree.sh
pnpm check:private-patterns
pnpm check:workflow-triggers
python3 tools/t3-cola/test_roadmap_backlog.py
pnpm check:ports
pnpm check:eslint-rules
pnpm lint
pnpm typecheck
# Keep workspace test processes sequential to avoid starving Vitest workers in constrained WSL/Docker runs.
pnpm --recursive --workspace-concurrency=1 --if-present test
pnpm --filter @branchatlas/web test:coverage
pnpm build
if [[ "${CI_LOCAL_FORCE_LOCAL:-}" != "1" ]] && command -v docker >/dev/null 2>&1 && timeout 10s docker info >/dev/null 2>&1; then
  docker build --tag branchatlas-playwright-ci:1.65.2 --file scripts/ci-playwright.Dockerfile scripts/
  docker run --rm --user "$(id -u):$(id -g)" --ipc=host --tmpfs "/workspace/node_modules:rw,exec,size=2g,uid=$(id -u),gid=$(id -g)" -e HOME=/tmp -e CI=true -e API_PORT="$api_port" -e WEB_PORT="$web_port" -e UPDATE_VISUAL_BASELINES -v "$PWD:/workspace" -w /workspace branchatlas-playwright-ci:1.65.2 bash -lc 'pnpm install --frozen-lockfile --store-dir=/opt/branchatlas-pnpm-store && pnpm --filter @branchatlas/web exec playwright --version | grep -Fx "Version 1.65.2" && if [ "$UPDATE_VISUAL_BASELINES" = "true" ]; then pnpm --filter @branchatlas/web exec playwright test e2e/visual-regression.spec.ts --update-snapshots; fi && pnpm --filter @branchatlas/web test:e2e'
else
  pnpm install --frozen-lockfile
  local_playwright_version="$(pnpm --filter @branchatlas/web exec playwright --version)"
  [[ "$local_playwright_version" == "Version 1.65.2" ]] || {
    echo "Docker is unavailable and local Playwright must be version 1.65.2; found: $local_playwright_version" >&2
    exit 1
  }
  echo "Docker is unavailable; running E2E with local $local_playwright_version."
  if [[ -z "$requested_api_port" || -z "$requested_web_port" ]]; then
    read -r free_api_port free_web_port < <(
      python3 - <<'PY'
import socket

sockets = []
try:
    for _ in range(2):
        sock = socket.socket()
        sock.bind(("127.0.0.1", 0))
        sockets.append(sock)
    print(*(sock.getsockname()[1] for sock in sockets))
finally:
    for sock in sockets:
        sock.close()
PY
    )
    api_port="${requested_api_port:-$free_api_port}"
    web_port="${requested_web_port:-$free_web_port}"
    export API_PORT="$api_port" WEB_PORT="$web_port"
  fi
  if [[ "${UPDATE_VISUAL_BASELINES:-}" = "true" ]]; then
    pnpm --filter @branchatlas/web exec playwright test e2e/visual-regression.spec.ts --update-snapshots
  fi
  pnpm --filter @branchatlas/web test:e2e
fi
git diff --exit-code -- pnpm-lock.yaml
if [[ -n "${PR_NUMBER:-}" ]]; then
  CI_DURATION_SECONDS="$SECONDS" bash scripts/post-ci-comment.sh "$PR_NUMBER"
else
  echo "PR comment privacy preflight skipped; PR_NUMBER is unset."
fi
