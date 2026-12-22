const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const test = require("node:test");

const scanner = path.join(__dirname, "../skills/next/scripts/scan.cjs");

// --claude-code: the expected /skilva:build form must not depend on the shell running the test.
function scan(tasks, frontmatter = "", flags = ["--json", "--claude-code"]) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "skilva-next-"));
  const artifact = path.join(root, "docs/brief/demo");
  fs.mkdirSync(artifact, { recursive: true });
  fs.writeFileSync(
    path.join(artifact, "brief.md"),
    `---\ntitle: Demo\nstatus: ready\n${frontmatter}---\n`,
  );
  fs.writeFileSync(path.join(artifact, "tasks.md"), tasks);
  const output = execFileSync(process.execPath, [scanner, root, ...flags]);
  fs.rmSync(root, { recursive: true, force: true });
  return flags.includes("--json") ? JSON.parse(output).top : output.toString();
}

test("scopes the resume command to the first unfinished task", () => {
  const first = scan(`## 1. First\n- [ ] one\n\n## 2. Second\n- [ ] two\n`);
  assert.equal(first.next_task_id, "1");
  assert.equal(first.next_command, "/skilva:build --tasks 1 docs/brief/demo");

  const second = scan(`## 1. First\n- [x] one\n\n## 2. Second\n- [ ] two\n`);
  assert.equal(second.next_task_id, "2");
  assert.equal(second.next_command, "/skilva:build --tasks 2 docs/brief/demo");
});

test("supports stable T-prefixed task identifiers", () => {
  const item = scan(
    `## T01 — First\n- [x] one\n\n## T02 — Second\n### Detail\n- [ ] two\n`,
  );
  assert.equal(item.next_task_id, "T02");
  assert.equal(item.next_command, "/skilva:build --tasks T02 docs/brief/demo");
});

test("carries base and branch when the brief declares them, tolerates their absence", () => {
  const legacy = scan(`## 1. First\n- [ ] one\n`);
  assert.equal(legacy.base, null);
  assert.equal(legacy.branch, null);
  assert.doesNotMatch(scan(`## 1. First\n- [ ] one\n`, "", []), /branch:/);

  const declared = scan(`## 1. First\n- [ ] one\n`, "base: pre-dev\nbranch: feat/demo\n");
  assert.equal(declared.base, "pre-dev");
  assert.equal(declared.branch, "feat/demo");
  assert.match(scan(`## 1. First\n- [ ] one\n`, "base: pre-dev\nbranch: feat/demo\n", []), /branch: feat\/demo -> pre-dev/);
});

test("maps command names written before the rename", () => {
  const tasks = `## 1. First\n- [ ] one\n`;
  for (const old of ["/ship docs/brief/demo", "/ship:ship docs/brief/demo", "/skilva:build docs/brief/demo"]) {
    const item = scan(tasks, `resume_cmd: ${old}\n`);
    assert.equal(item.next_command, "/skilva:build --tasks 1 docs/brief/demo");
  }
  assert.equal(scan(tasks, "resume_cmd: /other docs/x\n").next_command, "/other docs/x");
});

test("reads artifacts saved with Windows line endings", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "skilva-next-"));
  const artifact = path.join(root, "docs/brief/demo");
  fs.mkdirSync(artifact, { recursive: true });
  fs.mkdirSync(path.join(root, ".claude"));
  fs.writeFileSync(path.join(artifact, "brief.md"), "---\r\ntitle: Demo\r\nstatus: ready\r\n---\r\n");
  fs.writeFileSync(
    path.join(root, ".claude/trace.md"),
    "### save 2026-01-01T00:00:00Z | branch main | status: open\r\n- next: T02\r\n",
  );
  const out = JSON.parse(execFileSync(process.execPath, [scanner, root, "--json", "--claude-code"]));
  fs.rmSync(root, { recursive: true, force: true });
  assert.equal(out.top?.name, "Demo");
  assert.equal(out.top.path, "docs/brief/demo/brief.md");
  assert.equal(out.saves[0].next, "T02");
});
