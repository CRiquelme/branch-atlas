import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { detectPrivatePatterns } from "./check-private-patterns.mjs";

const uuid = ["00000000", "0000", "4000", "8000", "000000000001"].join("-");
const hostname = ["sample-host", "ts", "net"].join(".");
const ip = (...octets) => octets.join(".");
const t3Identifier = ["mcp", "sample"].join(":");
const homePath = ["", "home", "sample-user", "repo"].join("/");
const windowsPath = ["C:", "Users", "SampleUser", "repo"].join("\\");
const desktopName = ["DESKTOP", "SAMPLE"].join("-");
const tokenAssignment = ["token", "=", "sample-value"].join("");

const cases = [
  ["uuid-value", uuid],
  ["tailscale-hostname", hostname],
  ["carrier-grade-ipv4", ip(100, 64, 1, 2)],
  ["private-ipv4-10", ip(10, 1, 2, 3)],
  ["private-ipv4-172", ip(172, 20, 2, 3)],
  ["private-ipv4-192", ip(192, 168, 2, 3)],
  ["token-assignment", tokenAssignment],
  ["t3-identifier", t3Identifier],
  ["home-user-path", homePath],
  ["windows-user-path", windowsPath],
  ["workstation-hostname", desktopName],
];

function runGitleaks(sample) {
  const directory = mkdtempSync(join(tmpdir(), "branchatlas-pattern-test-"));
  try {
    writeFileSync(join(directory, "sample.txt"), sample);
    return spawnSync(
      "gitleaks",
      ["dir", "--no-banner", "--config", ".gitleaks.toml", directory],
      { encoding: "utf8", stdio: "ignore" },
    );
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}

for (const [rule, sample] of cases) {
  assert.ok(
    detectPrivatePatterns(sample).includes(rule),
    `expected ${rule} to reject its sample`,
  );
  assert.equal(runGitleaks(sample).status, 1, `gitleaks should reject ${rule}`);
}

assert.deepEqual(detectPrivatePatterns("clean text, no local identifiers."), []);
assert.deepEqual(detectPrivatePatterns(ip(100, 63, 255, 255)), []);
assert.deepEqual(detectPrivatePatterns(ip(172, 15, 255, 255)), []);
assert.equal(runGitleaks("clean text, no local identifiers.").status, 0);
process.stdout.write(
  `Private pattern tests passed (${cases.length} detector and gitleaks cases, 3 clean cases).\n`,
);
