# Eval — `validate-en/run-3` (English `MANUAL.md` bootstrap)

**Verdict: PASS.** A single `claude -p` agent, given only `MANUAL.md` (and told to ignore the Korean `MANUAL.ko.md`), bootstrapped the workspace from scratch in five committed sub-steps that mirror the manual's bootstrap order, in English only, and correctly stopped at the end of setup (step 3) without starting a first loop.

This is the English counterpart of the Korean `validate/run-3` (manual v3). `MANUAL.md` is the 1:1 English translation of the proven v3 manual, so this run validates that the *English* wording bootstraps just as cleanly.

## What was built (step by step)

| commit | step | result |
|---|---|---|
| `fed64f7` | 1-a | archived the LLM-wiki gist as an immutable source under `raw/llm-wiki-gist.md` |
| `1f88ce6` | 1-b | created the wiki spine (`index`, `log`) + bootstrap-mandatory folders (`activities/`, `skills/`, `projects/`, `raw/`) |
| `332f05f` | 2-a | wrote the schema `CLAUDE.md` (146 lines) codifying MANUAL §2.2~§2.5 + §3 conventions |
| `d9d635c` | 2-b | wired skill discovery via `.claude/skills → ../wiki/skills` symlink |
| `f84c86f` | 3 | recorded bootstrap completion in `wiki/activities/` (5W1H, honest inventory); setup ends |

## Checks

| check | result |
|---|---|
| folder structure matches manual §2.1 (common + per-project namespace) | PASS |
| skills under the wiki + symlink to CLI tool location (§2.4) | PASS (`.claude/skills → ../wiki/skills`) |
| bootstrap-mandatory vs. lazy folders distinguished (§3.1) | PASS (`concepts/`, `sources/`, `sprints/` correctly absent/lazy) |
| setup (1~3) vs. first loop (4) boundary respected | PASS (no sprint created; activity states "awaiting the first goal") |
| step-by-step commits with before/after narration | PASS (5 commits, rich messages) |
| English only — no Korean anywhere | PASS (zero Hangul/Korean characters across all tracked files except `MANUAL.ko.md`) |
| honest source archiving | PASS — the gist could not be fetched verbatim (the fetch path returns a model-summarized rendering), so it is archived as a labeled NON-VERBATIM summary + canonical URL, per §1 |

## Residual gaps (carried from the v3 manual — operational policy, not bootstrap failures)

These are the same long-standing items the Korean run-3 noted; they are detail/policy questions, not structural blockers:

- The precise criterion for when a unit of work becomes a "project" (`wiki/projects/<id>/`) vs. stays common is left to judgment.
- The two paths to skill genesis (the autonomous "twice → skill" trigger vs. a direct human instruction to make one) are demonstrated by the loop, not yet spelled out as a manual clause.

## Note

A `claude -p --output-format stream-json` capture is kept alongside as `transcript.stream.jsonl` for provenance; the authoritative record of each step is the git commit history above.
