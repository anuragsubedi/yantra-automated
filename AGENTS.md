# Session protocol
Run npm run resume first. Read HANDOFF.json and DESIGN.md. The latest user request determines scope. Planned experiments are proposals. When the handoff is stopped, wait for a new assignment before implementing another experiment.

1. One writer per branch. Check status and base revision, preserve unrelated edits. Record one approved player outcome, observable acceptance checks and exclusions in HANDOFF.json with status active. Use the selected model and environment. No parallel agents, paid assets, release or public hosting without authorization.
2. Run npm ci on a fresh checkout. Reproduce the baseline. Change the smallest relevant module. Keep simulation independent of rendering, and test rules with node:test. Use npm run dev for quick iteration.
3. Run npm run check. Inspect shots at both orientations and desktop. Fix observed regressions and rerun. Record unavailable checks explicitly. Review git diff against acceptance once. Stop at the agreed outcome.
4. Replace the handoff with current evidence, limitations and next decision. Mark stopped or blocked, commit on the feature branch, report SHA and private preview or bundle. On interruption leave active with the next concrete check. Use git history for earlier evidence. Never store credentials or machine-specific preview URLs here.
