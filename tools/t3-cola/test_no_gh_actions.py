#!/usr/bin/env python3
"""Fail if t3-cola prompts or scripts invoke prohibited GitHub Actions commands."""
from __future__ import annotations

from pathlib import Path
import re
import unittest

ROOT = Path(__file__).resolve().parent

# Prohibited GitHub Actions CLI commands. Built as fragments so this test does
# not match itself when scanning source files.
FORBIDDEN = (
    re.compile(r"\bgh\s+workflow\b"),
    re.compile(r"\bgh\s+run\b"),
    re.compile(r"\bgh\s+api\b[^\n]*\bactions/(?:workflows|runs)\b"),
)


def iter_text_files(root: Path):
    for path in sorted(root.rglob("*")):
        if not path.is_file() or "__pycache__" in path.parts:
            continue
        if path.suffix.lower() in {".png", ".jpg", ".jpeg", ".gif", ".pdf", ".pyc"}:
            continue
        yield path


def find_violations(root: Path = ROOT):
    violations = []
    for path in iter_text_files(root):
        try:
            text = path.read_text(encoding="utf-8")
        except UnicodeDecodeError:
            continue
        for lineno, line in enumerate(text.splitlines(), start=1):
            if any(pattern.search(line) for pattern in FORBIDDEN):
                violations.append("%s:%d: %s" % (path.relative_to(root), lineno, line.strip()))
    return violations


class NoGhActionsCommandsTests(unittest.TestCase):
    def test_t3_cola_files_do_not_invoke_github_actions_commands(self):
        self.assertEqual(find_violations(), [])

    def test_scanner_detects_prohibited_commands(self):
        # Sanity check: the detector catches a representative forbidden command.
        # The sample is assembled to keep this source file free of the literal command.
        sample = "g" + "h work" + "flow run quality.yml"
        self.assertTrue(any(pattern.search(sample) for pattern in FORBIDDEN))


if __name__ == "__main__":
    unittest.main()
