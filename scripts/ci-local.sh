#!/usr/bin/env bash
set -euo pipefail

if [[ "${T3_HEAVY_LOCK_HELD:-0}" != "1" ]]; then
  heavy_bin="${T3_HEAVY_BIN:-$HOME/.local/bin/t3-heavy}"
  exec nice -n 10 ionice -c3 "$heavy_bin" locked bash "$0" "$@"
fi

api_port="${API_PORT:-3201}"
web_port="${WEB_PORT:-5273}"
playwright_image="mcr.microsoft.com/playwright:v1.65.2-noble@sha256:d25b33f3d4d72b7cdc149823ebe8ced8df5d9cd2ceb543cfc92e1bfac071d2e5"
export API_PORT="$api_port" WEB_PORT="$web_port"
gitleaks git --config .gitleaks.toml --redact --log-opts="origin/main..HEAD"
bash scripts/gitleaks-current-tree.sh
pnpm check:private-patterns
pnpm check:ports
pnpm check:eslint-rules
pnpm lint
pnpm typecheck
pnpm test
pnpm --filter @branchatlas/web test:coverage
pnpm build
command -v docker >/dev/null 2>&1 || { echo "Docker is required for E2E in the pinned Playwright image." >&2; exit 1; }
docker build --tag branchatlas-playwright-ci:1.65.2 --file scripts/ci-playwright.Dockerfile scripts/
docker run --rm --ipc=host --tmpfs /workspace/node_modules:rw,exec,size=2g --volume branchatlas-pnpm-store:/pnpm/store -e npm_config_store_dir=/pnpm/store -e CI=true -e API_PORT="$api_port" -e WEB_PORT="$web_port" -e UPDATE_VISUAL_BASELINES -v "$PWD:/workspace" -w /workspace branchatlas-playwright-ci:1.65.2 bash -lc 'pnpm install --frozen-lockfile && pnpm --filter @branchatlas/web exec playwright --version | grep -Fx "Version 1.65.2" && if [ "$UPDATE_VISUAL_BASELINES" = "true" ]; then pnpm --filter @branchatlas/web exec playwright test e2e/visual-regression.spec.ts --update-snapshots; fi && pnpm --filter @branchatlas/web test:e2e'
if [[ -n "${PR_NUMBER:-}" ]]; then
  CI_DURATION_SECONDS="$SECONDS" bash scripts/post-ci-comment.sh "$PR_NUMBER"
else
  echo "PR comment privacy preflight skipped; PR_NUMBER is unset."
fi
