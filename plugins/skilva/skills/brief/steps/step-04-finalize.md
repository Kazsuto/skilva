# step 04 finalize

Keep the completed brief ready and report its path. No automatic commit, implementation, model session or browser. Render only on request. The user chooses whether to implement.

When `vcs` is `git`, write `base` (the branch checked out now) and `branch`
(`feat/<slug>`, or the user's name for it) into the brief frontmatter: build
creates the work branch from `origin/<base>` and returns the PR to `base`.
Skip both fields when `vcs` is `none`.

When `vcs` is `git`, offer once, in one line, to add `docs/brief/**/trace.md`
and `.worktrees/` to the repository `.gitignore`, yes by default: `brief.md`
and `tasks.md` are the durable spec history that `build` commits and later
removes explicitly once the spec closes, `trace.md` is a churny working
ledger that should never enter a commit, and the worktrees build creates are
checkouts. Add only what is missing; never duplicate an entry or rewrite
existing ones.

When the brief still holds an open technical decision (a choice of
architecture, data model, library or integration that the acceptance
criteria do not settle), end with one line asking whether to run a
proposal on it (« On lance une propose ? » in the conversation language),
with the command in the harness syntax (`/skilva:propose
docs/brief/<slug>` in Claude Code). Never start it yourself.

The current SKILL.md owns the workflow policy. User consent is required
before any agent, reviewer or advisor. No automatic validation sessions
for prose; no continuation after a user stop or completed result.
