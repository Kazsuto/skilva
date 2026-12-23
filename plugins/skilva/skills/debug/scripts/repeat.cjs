#!/usr/bin/env node
// Runs one command many times and reports how often it fails, how long it takes,
// and how many clean runs would show that a fix works. Zero dependencies.
//
//   node repeat.cjs [--runs 100] [--parallel 1] [--match "<text>"] [--timeout 60] "<command>"
//
// --match: the symptom, as plain text in the output. It decides alone, whatever the
// exit code; a failure without that text is counted apart. Without --match, a run
// fails when its exit code is not 0. A run past --timeout (seconds) is stopped and
// counted apart too.
// Exit code: 1 symptom seen, 0 never seen, 125 only other failures, 2 wrong usage
// (0, 1 and 125 are the codes `git bisect run` expects).

const { spawn, spawnSync } = require("child_process");

const USAGE = 'Usage: repeat.cjs [--runs 100] [--parallel 1] [--match "<text>"] [--timeout 60] "<command>"';
const TAIL = 2000;

function usage(why) {
  process.stderr.write(`${why}\n${USAGE}\n`);
  process.exit(2);
}

function parse(argv) {
  const opts = { runs: 100, parallel: 1, timeout: 60, match: null };
  const rest = [];
  for (let i = 0; i < argv.length; i++) {
    if (!argv[i].startsWith("--")) {
      rest.push(argv[i]);
      continue;
    }
    const key = argv[i].slice(2);
    const value = argv[++i];
    if (!Object.hasOwn(opts, key)) usage(`Unknown option --${key}`);
    if (!value) usage(`--${key} has no value`);
    opts[key] = key === "match" ? value : Number(value);
    if (key !== "match" && !(opts[key] > 0)) usage(`--${key} must be a positive number`);
  }
  if (!Number.isInteger(opts.runs) || !Number.isInteger(opts.parallel)) usage("--runs and --parallel must be whole numbers");
  if (rest.length !== 1) usage("Give the command as one quoted argument");
  return { ...opts, command: rest[0] };
}

// The shell starts children of its own: stopping only the shell would leave them running.
function stop(child) {
  if (process.platform === "win32") spawnSync("taskkill", ["/pid", String(child.pid), "/T", "/F"], { stdio: "ignore" });
  else {
    try {
      process.kill(-child.pid, "SIGKILL");
    } catch {}
  }
}

function runOnce({ command, match, timeout }) {
  return new Promise((resolve) => {
    const start = process.hrtime.bigint();
    let out = "";
    let seen = false;
    let timedOut = false;
    const child = spawn(command, { shell: true, detached: process.platform !== "win32", stdio: ["ignore", "pipe", "pipe"] });
    const timer = setTimeout(() => {
      timedOut = true;
      stop(child);
    }, timeout * 1000);
    const read = (chunk) => {
      out += chunk;
      if (match && out.includes(match)) seen = true;
      // Enough is kept for a match cut between two chunks.
      out = out.slice(-Math.max(TAIL, match ? match.length : 0));
    };
    for (const stream of [child.stdout, child.stderr]) stream.setEncoding("utf8").on("data", read);
    child.on("error", (e) => read(String(e)));
    child.on("close", (code) => {
      clearTimeout(timer);
      const ms = Number(process.hrtime.bigint() - start) / 1e6;
      const failed = code !== 0 || timedOut;
      const kind = seen || (!match && failed && !timedOut) ? "symptom" : failed ? "other" : "clean";
      resolve({ kind, ms, out, code, timedOut });
    });
  });
}

// Clean runs after which a bug still there at this rate would have shown up 95 times in 100.
function cleanRunsNeeded(failures, runs) {
  if (failures === runs) return 1;
  return Math.ceil(Math.log(0.05) / Math.log(1 - failures / runs));
}

async function main() {
  const opts = parse(process.argv.slice(2));
  const results = [];
  let started = 0;
  const worker = async () => {
    while (started < opts.runs) {
      started++;
      results.push(await runOnce(opts));
    }
  };
  await Promise.all(Array.from({ length: Math.min(opts.parallel, opts.runs) }, worker));

  const of = (kind) => results.filter((r) => r.kind === kind);
  const symptom = of("symptom");
  const other = of("other");
  const times = results.map((r) => r.ms).sort((a, b) => a - b);
  const ms = (n) => `${Math.round(n)} ms`;
  const lines = [
    `Symptom: ${symptom.length}/${opts.runs} runs (${((symptom.length / opts.runs) * 100).toFixed(1)} %)`,
    `Other failures: ${other.length}${other.some((r) => r.timedOut) ? `, ${other.filter((r) => r.timedOut).length} past ${opts.timeout} s` : ""}`,
    `Time: median ${ms(times[Math.floor(times.length / 2)])}, fastest ${ms(times[0])}, slowest ${ms(times[times.length - 1])}`,
  ];
  if (symptom.length) lines.push(`Clean runs needed to trust a fix (95 %): ${cleanRunsNeeded(symptom.length, opts.runs)}`);
  for (const [name, list] of [["symptom", symptom], ["other failure", other]])
    if (list.length) lines.push(`--- first ${name}, exit code ${list[0].code}, end of its output ---`, list[0].out.trim());
  process.stdout.write(lines.join("\n") + "\n");
  process.exitCode = symptom.length ? 1 : other.length ? 125 : 0;
}

main();
