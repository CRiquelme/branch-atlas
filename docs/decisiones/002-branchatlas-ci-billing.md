# Decision 002: BranchAtlas quality workflow

Date: 2026-12-06

The GitHub Actions workflow `.github/workflows/quality.yml` was disabled with `gh workflow disable quality.yml` because GitHub Actions is blocked by billing. The workflow file remains unchanged.

Observed state from `gh workflow list --all`:

```text
BranchAtlas quality	disabled_manually	442648091
```

Revert with:

```sh
gh workflow enable quality.yml
```

The only merge gate is the local command `pnpm ci:local`; every PR must include a comment with the tested SHA, result, and duration. On 2026-12-06, running this command at SHA `e809db2` failed because the repository does not define the `ci:local` command. It took 17.66 seconds. No passing result is claimed; the command must be available and pass before merge.
