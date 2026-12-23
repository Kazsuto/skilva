const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const test = require("node:test");

const SKILL_DIR = path.join(__dirname, "../skills/nap");
const SKILL = fs.readFileSync(path.join(SKILL_DIR, "SKILL.md"), "utf8");
const DEFAULT = "\n### New session (default)\n";
const CLEARED = "\n### Same session (`--clear`)\n";
const TRACE = path.join(__dirname, "../skills/save/scripts/trace.cjs");
const NEXT_TEXT = 'T02 du brief docs/brief/nap : le skill ; puis "T03"';

test("the skill is /nap, takes the next step as its argument", () => {
  assert.match(SKILL, /^---\nname: nap\n/);
  assert.match(SKILL, /^argument-hint: /m);
});

test("saves with trace, asks nothing, keeps the given text as next", () => {
  assert.match(SKILL, /skilva:save/);
  assert.match(SKILL, /Ask nothing/);
  assert.match(SKILL, /`--next`.*word for word/s);
});

test("keeps the two branches the tests below read", () => {
  assert.ok(SKILL.indexOf(DEFAULT) > 0 && SKILL.indexOf(CLEARED) > SKILL.indexOf(DEFAULT));
});

test("opens a new session by default, clears this one only with --clear", () => {
  const byDefault = SKILL.slice(SKILL.indexOf(DEFAULT), SKILL.indexOf(CLEARED));
  assert.match(byDefault, /mcp__ccd_session__start_session/);
  assert.match(byDefault, /missing or refuses, do not retry.*`\/skilva:next resume`/s);
  assert.match(byDefault, /detach_session/);
  assert.doesNotMatch(byDefault, /clear_session/);
  assert.match(SKILL.slice(SKILL.indexOf(CLEARED)), /clear_session/);
});

test("in T3 Code, opens a thread in this folder or restarts this one with a fresh context", () => {
  const byDefault = SKILL.slice(SKILL.indexOf(DEFAULT), SKILL.indexOf(CLEARED));
  const cleared = SKILL.slice(SKILL.indexOf(CLEARED));
  assert.match(byDefault, /mcp__t3-code__create_threads/);
  assert.doesNotMatch(byDefault, /freshContext/);
  assert.match(cleared, /mcp__t3-code__t3_thread_send`.*`freshContext`: true/s);
});

test("sends the words the SessionStart banner resumes on without asking", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "skilva-nap-banner-"));
  execFileSync("git", ["init", "-q"], { cwd: root });
  execFileSync(process.execPath, [TRACE, "save", "--next", NEXT_TEXT], { cwd: root });
  const scan = path.join(__dirname, "../skills/next/scripts/scan.cjs");
  const banner = execFileSync(process.execPath, [scan, "--banner"], { cwd: root, encoding: "utf8" });
  fs.rmSync(root, { recursive: true, force: true });
  assert.match(banner, /message says "skilva:next resume"/);
  assert.match(SKILL, /`prompt`: "Run skilva:next resume:/);
});

test("stops when nothing is saved or left to do", () => {
  assert.match(SKILL, /save fails, or nothing is left to do, say so and stop/);
});

test("trace writes the /nap text as the save's next line, as is", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "skilva-nap-skill-"));
  execFileSync("git", ["init", "-q"], { cwd: root });
  execFileSync(process.execPath, [TRACE, "save", "--done", "nap test", "--next", NEXT_TEXT], { cwd: root });
  const ledger = fs.readFileSync(path.join(root, ".claude/trace.md"), "utf8");
  fs.rmSync(root, { recursive: true, force: true });
  assert.ok(ledger.includes(`- next: ${NEXT_TEXT}\n`), ledger);
});
