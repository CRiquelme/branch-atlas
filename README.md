# BranchAtlas

BranchAtlas is a web workspace for organizing software projects as branches and tasks. It gives a team one place to see the work hierarchy and update task status.

## What works today

- Create and select projects.
- Add branches and nested subbranches.
- Add tasks to branches, with optional descriptions.
- Move tasks between pending, working, blocked, in review, completed, and discarded.
- Collapse and expand branches in the tree view.
- Store project data in SQLite so it remains available after the API restarts.
- Use the responsive interface on desktop and small screens.

The first increment does not include agent execution, real-time collaboration, project import or export, or the map view.

## Run locally

Requirements: Node.js 22.13 or newer and pnpm 11.

If pnpm is not installed, use Corepack to activate the version pinned by this repository:

```sh
corepack enable
corepack prepare pnpm@11.24.0 --activate
```

```sh
pnpm install
pnpm db:migrate
pnpm dev
```

Open [http://localhost:5173](http://localhost:5173). The API listens on port `3101`; the web development server proxies API requests to it. By default, SQLite data is stored in `apps/api/data/branchatlas.sqlite` and that local database is excluded from Git. Set `BRANCHATLAS_DB_PATH` to choose a different location.

To build and verify the workspace:

```sh
pnpm build
pnpm typecheck
pnpm lint
pnpm test
pnpm --filter @branchatlas/web exec playwright install chromium
pnpm test:e2e
```

To open the app from another computer on the same private network, run the development server on the host machine and visit `http://<host-ip>:5173`. Allow inbound TCP on port `5173` in the host's private-network firewall profile. The API remains bound to `127.0.0.1:3101`; Vite proxies `/api` requests locally, so port `3101` does not need to be exposed to other devices. Do not expose the development server to the public Internet.

## Dedicated WSL deployment

For the private always-on deployment pattern, see the [WSL operations guide](docs/operacion/branch-atlas-wsl.md) (Spanish). It covers the user services, deployment checkout, roadmap endpoints, and tailnet publishing without machine-specific values.

## Next steps

The roadmap includes versioned project export and import, a map view, and further decisions about collaboration, permissions, and agent activity. These are not implemented in this release. See [ROADMAP.md](ROADMAP.md) for current scope and progress.

## Contributing

Open an issue to discuss a bug or proposed change. For code contributions, create a focused branch, include or update tests for observable behavior, run the verification commands above, and submit a pull request with a concise description of the change.

## License

BranchAtlas is distributed under the [Apache License 2.0](LICENSE).
