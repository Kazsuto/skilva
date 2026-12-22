const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { execFileSync, execSync, spawnSync } = require("node:child_process");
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

test("a spec waiting for approval is always shown, with the skill that finishes it", (t) => {
  const root = repo(t);
  for (const [file, status] of [["docs/brief/demo/brief.md", "draft"], ["docs/proposals/0001-x/PROPOSAL.md", "Draft"]]) {
    fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    fs.writeFileSync(path.join(root, file), `---\nstatus: ${status}\nresume_cmd: /build x\n---\n`);
  }
  for (const flags of [[], ["--banner"]]) {
    const out = run(root, scanner, "--claude-code", ...flags);
    assert.match(out, /WAITING FOR APPROVAL/);
    assert.match(out, /\/skilva:brief docs\/brief\/demo/);
    assert.match(out, /\/skilva:propose docs\/proposals\/0001-x\/PROPOSAL\.md/);
    assert.doesNotMatch(out, /build x/);
  }
  run(root, tracer, "save", "--done", "a", "--next", "b");
  assert.match(run(root, scanner, "--banner", "--claude-code"), /\[draft\] waiting for approval -> \/skilva:brief/);
});

test("Codex gets $skilva:build, even from the hook it shares with Claude Code", (t) => {
  const root = repo(t);
  fs.mkdirSync(path.join(root, "docs/brief/demo"), { recursive: true });
  fs.writeFileSync(path.join(root, "docs/brief/demo/brief.md"), "---\nstatus: ready\n---\n");
  const env = { ...process.env, PLUGIN_ROOT: "x", CLAUDE_PLUGIN_ROOT: "x" };
  const out = execFileSync(process.execPath, [scanner, "--banner", "--claude-code"], { cwd: root, env, encoding: "utf8" });
  assert.match(out, /-> \$skilva:build docs\/brief\/demo/);
  assert.match(out, /run \$skilva:next/);
});

test("a message that only asks to resume is the yes to a single open save", (t) => {
  const root = repo(t);
  run(root, tracer, "save", "--done", "a", "--next", "b");
  assert.match(run(root, scanner, "--banner"), /only asks to resume/);
  const date = JSON.parse(run(root, scanner, "--json")).saves[0].date;
  run(root, tracer, "save", "--done", "c", "--next", "d", "--keep", date);
  assert.doesNotMatch(run(root, scanner, "--banner"), /only asks to resume/);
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

const tracer = path.join(__dirname, "../skills/save/scripts/trace.cjs");
const run = (cwd, script, ...argv) => execFileSync(process.execPath, [script, ...argv], { cwd, encoding: "utf8" });

function repo(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "skilva-repo-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  execFileSync("git", ["init", "-q", "-b", "main"], { cwd: root });
  return root;
}

test("the banner lets a first message that already asks for something go first", (t) => {
  const root = repo(t);
  run(root, tracer, "save", "--done", "a", "--next", "b", "--planned", "later");
  const out = run(root, scanner, "--banner", "--claude-code");
  assert.match(out, /already asks for something.*do that first/);
  assert.ok(out.indexOf("already asks") < out.indexOf("Ask only"));
  assert.match(out, /planned: later/);
});

test("finds the saves from a subdirectory", (t) => {
  const root = repo(t);
  run(root, tracer, "save", "--done", "a", "--next", "finish b");
  fs.mkdirSync(path.join(root, "src"));
  assert.match(run(path.join(root, "src"), scanner), /^Next: finish b/);
});

test("puts a review with an unchecked critical point first", (t) => {
  const root = repo(t);
  const put = (file, text) => {
    fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    fs.writeFileSync(path.join(root, file), text);
  };
  const report = (mark) => `---\ntype: review\ntitle: Login\n---\n- [${mark}] R01 [critical] x\n- [ ] R02 [minor] y\n`;
  put("docs/brief/demo/brief.md", "---\ntitle: Demo\nstatus: in_progress\n---\n");
  put("docs/review/r/report.md", report(" "));
  const first = () => JSON.parse(run(root, scanner, "--json")).top;
  assert.equal(first().name, "Login");
  assert.equal(first().progress, "0/2 points, 1 critical");
  put("docs/review/r/report.md", report("x"));
  assert.equal(first().name, "Demo");
});

test("the ledger is ignored by git from the hook's first write, once", (t) => {
  const root = repo(t);
  const git = (...argv) => execFileSync("git", argv, { cwd: root, encoding: "utf8" });
  run(root, tracer, "--hook");
  assert.equal(git("status", "--short", "-uall"), "");
  fs.writeFileSync(path.join(root, "a.txt"), "x");
  run(root, tracer, "--hook");
  assert.equal(git("status", "--short", "-uall"), "?? a.txt\n");
  git("add", "-f", ".claude/trace.md");
  run(root, tracer, "--hook");
  const exclude = fs.readFileSync(path.join(root, ".git/info/exclude"), "utf8");
  assert.equal(exclude.match(/trace\.md/g).length, 1);
});

test("recalls a resumed save on the board until a newer one, never in the banner", (t) => {
  const root = repo(t);
  run(root, tracer, "save", "--done", "a", "--next", "long task");
  const [{ date }] = JSON.parse(run(root, tracer, "saves"));
  const unknown = spawnSync(process.execPath, [scanner, "--resume", "2020-01-01T00:00:00Z"], { cwd: root, encoding: "utf8" });
  assert.equal(unknown.status, 1);
  assert.equal(JSON.parse(run(root, tracer, "saves")).length, 1);
  run(root, scanner, "--resume", date);
  assert.match(run(root, scanner), /Last resumed, no save since.*long task/);
  assert.equal(run(root, scanner, "--banner"), "");
  run(root, tracer, "save", "--done", "finished");
  assert.doesNotMatch(run(root, scanner), /Last resumed/);
});

test("--keep leaves a save about other work open, and refuses an unknown one", (t) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "skilva-keep-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  execFileSync("git", ["init", "-q"], { cwd: root });
  const trace = path.join(__dirname, "../skills/save/scripts/trace.cjs");
  const ledger = path.join(root, ".claude/trace.md");
  const save = (...args) => spawnSync(process.execPath, [trace, "save", ...args], { cwd: root, encoding: "utf8" });
  const open = () => fs.readFileSync(ledger, "utf8").match(/status: open/g).length;
  save("--next", "other work");
  const text = fs.readFileSync(ledger, "utf8").replace(/### save \S+/, "### save 2026-01-01T00:00:00Z");
  fs.writeFileSync(ledger, text);

  assert.equal(save("--next", "mine", "--keep", "2025-01-01T00:00:00Z").status, 1);
  assert.equal(fs.readFileSync(ledger, "utf8"), text);
  assert.equal(save("--next", "mine", "--keep", "2026-01-01T00:00:00Z").status, 0);
  assert.equal(open(), 2);
  assert.doesNotMatch(fs.readFileSync(ledger, "utf8"), /- keep:/);
  save("--next", "mine again");
  assert.equal(open(), 1);
});

test("a save drops history older than 30 days, never an open save or a shipped line", (t) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "skilva-prune-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  execFileSync("git", ["init", "-q", "-b", "main"], { cwd: root });
  const day = (n) => new Date(Date.now() - n * 24 * 60 * 60 * 1000).toISOString().replace(/\.\d+Z$/, "Z");
  const entry = (n, what, status = "wip") => `- [src] ${day(n)} | done: ${what} | files: - | status: ${status}`;
  const block = (n, branch, status, next) => `\n### save ${day(n)} | branch ${branch} | status: ${status}\n- next: ${next}\n`;
  const ledger = path.join(root, ".claude/trace.md");
  fs.mkdirSync(path.dirname(ledger));
  fs.writeFileSync(ledger, ["# Trace", "", "a note by hand", entry(40, "old-edit"), entry(40, "old-ship", "shipped"), entry(29, "recent-edit"),
    block(40, "main", "resumed", "old-closed"), entry(39, "after-block"), entry(28, "recent-past-block"), block(40, "other", "open", "old-open-elsewhere"),
    block(40, "main", "open", "old-open-here"), block(29, "main", "superseded", "recent-closed"), ""].join("\n"));
  execFileSync(process.execPath, [path.join(__dirname, "../skills/save/scripts/trace.cjs"), "save", "--next", "new-save"], { cwd: root });
  const text = fs.readFileSync(ledger, "utf8");
  for (const gone of ["old-edit", "old-closed", "after-block"]) assert.ok(!text.includes(gone), gone);
  for (const kept of ["a note by hand", "old-ship", "recent-edit", "recent-past-block", "old-open-elsewhere", "old-open-here", "recent-closed", "new-save"])
    assert.ok(text.includes(kept), kept);
  assert.match(text, /\| branch other \| status: open\n- next: old-open-elsewhere/);
  assert.equal(text.match(/^### save /gm).length, 4);
});

test("a committed .trace-state never reaches a shell or git's options", (t) => {
  const root = repo(t);
  fs.mkdirSync(path.join(root, ".claude"));
  for (const head of ["HEAD & echo pwned> pwned.txt & rem ", "HEAD; echo pwned > pwned.txt #", "--output=pwned.txt"]) {
    fs.writeFileSync(path.join(root, ".claude/.trace-state"), JSON.stringify({ files: {}, head }));
    run(root, tracer, "--hook");
    // Git appends "..HEAD" to an injected --output name: match the prefix, not the exact file.
    assert.deepEqual(fs.readdirSync(root).filter((f) => f.startsWith("pwned")), [], head);
  }
});

test("a save whose date is not a date never reaches the command the banner asks to run", (t) => {
  const root = repo(t);
  fs.mkdirSync(path.join(root, ".claude"));
  fs.writeFileSync(path.join(root, ".claude/trace.md"), "### save $(echo${IFS}x) | branch main | status: open\n- next: b\n");
  assert.equal(run(root, scanner, "--banner"), "");
});

test("the hook still logs when git status is larger than 1 MB", (t) => {
  const root = repo(t);
  run(root, tracer, "--hook");
  // Index entries with no file on disk: a long status without writing thousands of files.
  const blob = execFileSync("git", ["hash-object", "-w", "--stdin"], { cwd: root, input: "", encoding: "utf8" }).trim();
  const dir = `${"a".repeat(200)}/${"b".repeat(200)}`;
  const entries = Array.from({ length: 3000 }, (_, i) => `100644 ${blob}\t${dir}/${i}\n`).join("");
  execFileSync("git", ["update-index", "--index-info"], { cwd: root, input: entries });
  run(root, tracer, "--hook");
  assert.match(fs.readFileSync(path.join(root, ".claude/trace.md"), "utf8"), /done: edited 3000 files/);
});

test("a brief with a BOM is seen, another tool's `type: brief` without status is not", (t) => {
  const root = repo(t);
  fs.mkdirSync(path.join(root, "docs/brief/demo"), { recursive: true });
  fs.writeFileSync(path.join(root, "docs/brief/demo/brief.md"), "\ufeff---\ntitle: Demo\nstatus: ready\n---\n");
  fs.writeFileSync(path.join(root, "docs/cadrage.md"), "---\ntype: brief\nclient: x\n---\n");
  const out = JSON.parse(run(root, scanner, "--json"));
  assert.deepEqual([...out.open, ...out.wip].map((i) => i.name), ["Demo"]);
});

test("the hook keeps accented names and names the brief of a new folder", (t) => {
  const root = repo(t);
  run(root, tracer, "--hook");
  fs.mkdirSync(path.join(root, "docs/brief/demo"), { recursive: true });
  fs.writeFileSync(path.join(root, "docs/brief/demo/idée.md"), "x");
  run(root, tracer, "--hook");
  assert.match(fs.readFileSync(path.join(root, ".claude/trace.md"), "utf8"), /- \[brief:demo\] .*files: docs\/brief\/demo\/idée\.md /);
});

test("reads the fields of a save rewritten with Windows line endings", (t) => {
  const root = repo(t);
  fs.mkdirSync(path.join(root, ".claude"));
  fs.writeFileSync(path.join(root, ".claude/trace.md"), "### save 2026-01-01T00:00:00Z | branch main | status: open\r\n- next: T02\r\n");
  assert.equal(JSON.parse(run(root, tracer, "saves"))[0].next, "T02");
});

test("refuses a save that would drop a field, and leaves the open one alone", (t) => {
  const root = repo(t);
  run(root, tracer, "save", "--done", "a", "--next", "b");
  for (const [bad, why] of [
    [["--todo", "x"], /unknown field "--todo"/],
    [["--remember", "x", "--remember", "y"], /--remember given twice/],
    [["--left", "--next", "x"], /--left has no value/],
    [["--left"], /--left has no value/],
  ]) {
    const out = spawnSync(process.execPath, [tracer, "save", "--done", "c", ...bad], { cwd: root, encoding: "utf8" });
    assert.equal(out.status, 1);
    assert.match(out.stderr, why);
  }
  const saves = JSON.parse(run(root, tracer, "saves", "--all"));
  assert.deepEqual(saves.map((s) => [s.done, s.status]), [["a", "open"]]);
});

test("hooks.json logs the turn on Stop, then shows it at startup and after /clear", (t) => {
  const plugin = path.join(__dirname, "..");
  const { hooks } = JSON.parse(fs.readFileSync(path.join(plugin, "hooks/hooks.json"), "utf8"));
  const root = repo(t);
  const fire = (event) =>
    execSync(hooks[event][0].hooks[0].command.replaceAll("${CLAUDE_PLUGIN_ROOT}", plugin), { cwd: root, encoding: "utf8" });
  fs.writeFileSync(path.join(root, "a.txt"), "x");
  assert.equal(fire("Stop"), "");
  assert.match(fire("SessionStart"), /^RECENT \(from trace\):\n.*edited 1 file/);
  for (const source of ["startup", "clear"]) assert.match(source, new RegExp(`^(?:${hooks.SessionStart[0].matcher})$`));
});

// Expected buckets: ../skills/next/references/state-contract.md.
test("offers what can be built, holds what waits for approval, hides what is finished", (t) => {
  const root = repo(t);
  const put = (file, text) => {
    fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    fs.writeFileSync(path.join(root, file), text);
  };
  for (const status of ["draft", "ready", "in_progress", "shipped", "superseded"])
    put(`docs/brief/${status}/brief.md`, `---\ntitle: brief ${status}\nstatus: ${status}\n---\n`);
  for (const status of ["Draft", "Review", "Accepted", "Rejected"])
    put(`docs/proposals/${status}/PROPOSAL.md`, `---\ntitle: proposal ${status}\nstatus: ${status}\n---\n`);
  put("docs/proposals/built/PROPOSAL.md", "---\ntitle: proposal built\nstatus: Accepted\n---\n");
  put("docs/proposals/built/PROPOSAL.shipped", "");
  const out = JSON.parse(run(root, scanner, "--json"));
  const names = (bucket) => out[bucket].map((i) => i.name).sort();
  assert.deepEqual(names("open"), ["brief in_progress", "brief ready", "proposal Accepted"]);
  assert.deepEqual(names("wip"), ["brief draft", "proposal Draft", "proposal Review"]);
  assert.deepEqual(names("done"), ["brief shipped", "brief superseded", "proposal Rejected", "proposal built"]);
  assert.equal(out.top.name, "brief in_progress");

  assert.doesNotMatch(run(root, scanner), /board may be stale/);
  run(root, tracer, "done", "delivered", "--context", "brief:ready", "--status", "shipped");
  assert.deepEqual(run(root, scanner).match(/^.*board may be stale.*$/gm).map((l) => l.trim().split(" [")[0]), ["brief ready"]);
});
