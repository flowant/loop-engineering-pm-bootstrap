# T3 — `git rm wiki/log.md` (the deliberate deletion)

_Task of [[sprints/2026-06-30-211500-consolidate-timelines/sprint]] (loop #7).
Op: **refactor** (remove). Commit 3._

## Objective

Delete `wiki/log.md` from the repository — a **deliberate file removal**, the act
the whole loop exists for. This must come **after** T2 (every `log.md` wiki-link
already repointed/de-linked), so the deletion leaves **zero** dangling links.

## Procedure

1. Confirm preconditions: `grep -rn '\[\[log\]\]' wiki` is empty (T2 done); the
   working tree is otherwise clean.
2. `git rm wiki/log.md` — an **explicit single pathspec**. Do **not** `git add -A`
   or stage anything else (especially not `.obsidian/` or any editor state). The
   commit must contain exactly this one deletion.
3. Verify `wiki/log.md` is gone from disk and staged as a deletion.

## Output

`wiki/log.md` removed; staged as a deletion; nothing else staged.

## Verification (PASS/FAIL)

- [ ] `wiki/log.md` no longer exists on disk. → else FAIL.
- [ ] `git status` shows exactly one staged change: `deleted: wiki/log.md`
      (no stray adds). → else FAIL.
- [ ] `grep -rn '\[\[log\]\]' wiki` still empty (no link was reintroduced). → else FAIL.
