# T2 [build: data] — `listCategory` in wiki-stats.js (existing functions unchanged)

**Op:** build. Pure, read-only data layer (spec §17.1).

## Do

Add to `services/m1-mcp-app-dashboard/src/wiki-stats.js`:

- `listCategory(wikiRoot, category) → item[] | null` where each item is
  `{ ref, label, title, order }`, in a **deterministic canonical order** (sorted by
  `label` ascending — no readdir-order dependence). `null` for an unknown category.
  - `activities` → reuse `listActivities`; `ref=activities/<id>`, `label=order=id`.
  - `concepts`/`sources` → `*.md` stems; `ref=<cat>/<stem>`, `label=order=stem`.
  - `skills` → immediate subdirs with `SKILL.md` (mirror `countSkills`);
    `ref=skills/<name>`, `label=order=name`, `title` from `<name>/SKILL.md`.
  - `sprints` → every `sprint.md` (mirror `countSprints`); `ref=<reldir>/sprint`,
    `label` = the folder basename, `order` = the folder basename (timestamp-prefixed
    → chronological), `title` from the file.
- **The six existing exports stay byte-identical** (`computeStats`/`listActivities`/
  `readActivity`/`buildModel`/`getDoc`/`resolveDoc`). New private helpers only.

## Verify (PASS/FAIL)

- [ ] `git diff` shows the six existing functions unchanged (additive only).
- [ ] In node: for every category, `listCategory(cat).length === computeStats()[cat]`
      (the drift gate) and **every** `item.ref` resolves (`getDoc !== null`).
- [ ] Deterministic: two calls byte-identical; no `Date`/`Math.random`/network/write.
