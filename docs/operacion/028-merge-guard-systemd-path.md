# Roadmap 028: merge guard under systemd

The user systemd manager starts `t3-cola.service` with a PATH that excludes
`~/.local/bin`. An interactive shell includes that directory. The queue
dispatcher therefore could not find either `t3-heavy` for queue-owned local CI
or `t3-merge-guard` before a pinned merge.

The active dispatcher now resolves both wrappers from `~/.local/bin` first and
uses PATH only as a fallback. The focused source patch and embedded regression
are in [028-merge-guard-systemd-path.patch](../../tools/t3-cola/patches/028-merge-guard-systemd-path.patch).
The test uses a minimal PATH and mocked process calls; it does not execute a
merge or send a webhook. The queue still passes `--match-head-commit` with the
receipt SHA.

The dispatcher installation lives in `~/.local/lib/t3-kit` and is not a Git
checkout in this environment. The patch file preserves the reviewed fix for
the kit source; infrastructure verification below confirms that the active
installation contains and exercises the same change.

## Verification

- systemd PATH: `/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin:/usr/games:/usr/local/games:/snap/bin`.
- Interactive PATH includes `$HOME/.local/bin`.
- Dispatcher Python compile passed.
- The new dispatcher self-test cases passed for `t3-heavy` and
  `t3-merge-guard` with `PATH=/usr/bin:/bin`, mocked execution, and no webhook.
- The complete installed-kit self-test reaches an existing checkout-only
  roadmap graph test and then exits because the installed kit has no `.git`
  checkout. Aviso and bootstrap self-tests passed.
- Project `t3-heavy ci:local` passed on the branch SHA; its receipt is local and
  keyed to that exact SHA.
- Visual review passed at 1280x800 and 390x844.
