# Decision 008: BranchAtlas quality workflow

Date: 2026-12-06

The GitHub Actions quality workflow was disabled manually because Actions is blocked by billing. The workflow file remains unchanged.

Re-enable the workflow with:

```sh
gh workflow enable quality.yml
```

The local command `pnpm ci:local` is the quality gate. Each PR requires a comment with the tested revision, result, and duration. An earlier attempt failed because the command was not yet defined and took 17.66 seconds. In the current verification, `pnpm ci:local` completed successfully, including the Playwright end-to-end suite. No GitHub Actions billing change was made.
