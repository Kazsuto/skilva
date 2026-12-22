// The save blocks of .claude/trace.md, read by trace.cjs (which writes them) and
// by next's scan.cjs. Format: ../references/format.md.

const SAVE_FIELDS = ["done", "left", "next", "remember", "planned"];
// The date is pasted into a command the agent is asked to run, and a cloned
// repository can ship this file: accept the exact format trace.cjs writes.
const SAVE_HEADER = /^### save (\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ) \| branch (.*?) \| status: (\w+)\s*$/;

// Every save, oldest first. CRLF tolerant: an editor may have rewritten the file.
function parseSaves(text) {
  const saves = [];
  let cur = null;
  for (const line of text.split(/\r?\n/)) {
    const h = line.match(SAVE_HEADER);
    if (h) {
      cur = { date: h[1], branch: h[2], status: h[3] };
      saves.push(cur);
      continue;
    }
    const f = cur && line.match(/^- (\w+): (.*)$/);
    if (f && SAVE_FIELDS.includes(f[1])) cur[f[1]] = f[2];
    else if (line.startsWith("#")) cur = null;
  }
  return saves;
}

module.exports = { SAVE_FIELDS, SAVE_HEADER, parseSaves };
