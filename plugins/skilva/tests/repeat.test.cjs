const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");

const repeat = path.join(__dirname, "../skills/debug/scripts/repeat.cjs");

function run(t, source, ...options) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "skilva-repeat-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  fs.writeFileSync(path.join(dir, "case.cjs"), source);
  return spawnSync(process.execPath, [repeat, ...options, "node case.cjs"], { cwd: dir, encoding: "utf8" });
}

// Fails one run in four, counted in a file.
const ONE_IN_FOUR = `
const fs = require("fs");
const n = fs.existsSync("n") ? Number(fs.readFileSync("n", "utf8")) : 0;
fs.writeFileSync("n", String(n + 1));
if (n % 4 === 0) { console.log("sold twice"); process.exit(1); }`;

test("the failure rate gives the number of clean runs a fix needs", (t) => {
  const r = run(t, ONE_IN_FOUR, "--runs", "8");
  assert.equal(r.status, 1);
  assert.match(r.stdout, /Symptom: 2\/8 runs \(25\.0 %\)/);
  // 0.75^10 = 0.056 and 0.75^11 = 0.042: eleven is the first below 5 %.
  assert.match(r.stdout, /trust a fix \(95 %\): 11/);
});

test("a failure without the symptom text is another bug", (t) => {
  const r = run(t, ONE_IN_FOUR, "--runs", "4", "--match", "wrong name");
  assert.equal(r.status, 125);
  assert.match(r.stdout, /Symptom: 0\/4/);
  assert.match(r.stdout, /Other failures: 1/);
});

test("the symptom text counts even when the command exits with 0", (t) => {
  const r = run(t, 'console.log("total: 24,00 €")', "--runs", "2", "--parallel", "2", "--match", "24,00 €");
  assert.equal(r.status, 1);
  assert.match(r.stdout, /Symptom: 2\/2/);
});

test("a run past its time limit is stopped, with what it started", (t) => {
  const source = `
const { spawn } = require("child_process");
spawn(process.execPath, ["-e", "setTimeout(() => require('fs').writeFileSync('alive', ''), 3000)"], { stdio: "inherit" });
setInterval(() => {}, 1000);`;
  const start = Date.now();
  const r = run(t, `${source}`, "--runs", "1", "--timeout", "1");
  assert.equal(r.status, 125);
  assert.match(r.stdout, /1 past 1 s/);
  // The output pipe stays open until the grandchild is gone too.
  assert.ok(Date.now() - start < 2900);
});

test("a wrong option is refused before anything runs", (t) => {
  const r = run(t, "", "--run", "3");
  assert.equal(r.status, 2);
  assert.match(r.stderr, /Unknown option --run/);
});
