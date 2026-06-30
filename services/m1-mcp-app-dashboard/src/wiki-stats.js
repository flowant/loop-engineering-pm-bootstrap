// Pure, read-only data layer over the LLM wiki (see ../../../wiki and the project
// spec at wiki/projects/m1-mcp-app-dashboard/spec.md §3.1/§4).
//
// Every export is a PURE function of the wiki files at read time:
//   - deterministic — no Date, no Math.random, no network, no LLM;
//   - read-only — only directory listings and existence checks, never a write.
// So two calls on an unchanged wiki return byte-identical results, which is what
// lets the smoke test assert the output by equivalence against an independent
// re-count.

import fs from 'node:fs';
import path from 'node:path';

// An activity file is named YYYY-MM-DD-HHMMSS-<slug>.md (schema §3).
const ACTIVITY_RE = /^\d{4}-\d{2}-\d{2}-\d{6}-.+\.md$/;

// The activity *id* is the filename without ".md". For UNTRUSTED input (status_item,
// spec §8) we require a stricter kebab id than the on-disk filter: it forbids '/', '\',
// and '..', so a traversal id is rejected before any filesystem access. The slug part
// of every real activity filename is lowercase kebab-case, so this never excludes a
// genuine activity.
const ACTIVITY_ID_RE = /^\d{4}-\d{2}-\d{2}-\d{6}-[a-z0-9-]+$/;

function safeReaddir(dir) {
  try {
    return fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return []; // missing folder -> count 0, never throw
  }
}

// The first Markdown H1 ("# ...") in `text`, trimmed; '' if there is none. Pure.
function headingOf(text) {
  for (const line of text.split('\n')) {
    const m = /^#\s+(.+?)\s*$/.exec(line);
    if (m) return m[1];
  }
  return '';
}

// Same, read from a file path; '' if the file is unreadable. Pure read-only.
function firstHeading(file) {
  try {
    return headingOf(fs.readFileSync(file, 'utf8'));
  } catch {
    return '';
  }
}

// activities = entries directly in wiki/activities/ matching the activity pattern
// (so a stray README.md in that folder would not be counted).
export function countActivities(wikiRoot) {
  return safeReaddir(path.join(wikiRoot, 'activities'))
    .filter((e) => e.isFile() && ACTIVITY_RE.test(e.name))
    .length;
}

// *.md files directly under a wiki subfolder (no recursion, directories excluded).
function countMarkdownFiles(wikiRoot, sub) {
  return safeReaddir(path.join(wikiRoot, sub))
    .filter((e) => e.isFile() && e.name.endsWith('.md'))
    .length;
}

export function countConcepts(wikiRoot) {
  return countMarkdownFiles(wikiRoot, 'concepts');
}

export function countSources(wikiRoot) {
  return countMarkdownFiles(wikiRoot, 'sources');
}

// skills = immediate subdirectories of wiki/skills/ that contain a SKILL.md.
// Skills live at <name>/SKILL.md, not <name>.md; symlinked skill dirs count, so we
// statSync (which follows the link) to classify the entry.
export function countSkills(wikiRoot) {
  const skillsDir = path.join(wikiRoot, 'skills');
  return safeReaddir(skillsDir).filter((e) => {
    const entry = path.join(skillsDir, e.name);
    let isDir = e.isDirectory();
    if (e.isSymbolicLink()) {
      try { isDir = fs.statSync(entry).isDirectory(); } catch { isDir = false; }
    }
    return isDir && fs.existsSync(path.join(entry, 'SKILL.md'));
  }).length;
}

// Collect every file named `name` under `root`, recursing REAL directories only
// (symlinks are not traversed -> no cycles).
function collectFiles(root, name, acc) {
  for (const e of safeReaddir(root)) {
    const p = path.join(root, e.name);
    if (e.isDirectory()) collectFiles(p, name, acc); // real dirs only; skip symlinks
    else if (e.isFile() && e.name === name) acc.push(p);
  }
  return acc;
}

// sprints = every sprint.md anywhere under wiki/ (common AND per-project).
export function countSprints(wikiRoot) {
  return collectFiles(wikiRoot, 'sprint.md', []).length;
}

// The full counts object — the data contract (spec.md §3.1).
export function computeStats(wikiRoot) {
  return {
    activities: countActivities(wikiRoot),
    concepts: countConcepts(wikiRoot),
    sources: countSources(wikiRoot),
    skills: countSkills(wikiRoot),
    sprints: countSprints(wikiRoot),
  };
}

// listActivities = the activity timeline as structured entries (spec.md §7.1), sorted
// by `id` ASCENDING. Because the filename is zero-padded YYYY-MM-DD-HHMMSS, lexical sort
// IS chronological order (newest entry last). The members are exactly the files
// countActivities() counts, so `listActivities(r).length === countActivities(r)`. Pure.
export function listActivities(wikiRoot) {
  const dir = path.join(wikiRoot, 'activities');
  return safeReaddir(dir)
    .filter((e) => e.isFile() && ACTIVITY_RE.test(e.name))
    .map((e) => e.name)
    .sort()
    .map((name) => {
      const id = name.slice(0, -3); // drop ".md"
      const m = /^(\d{4}-\d{2}-\d{2})-(\d{6})-(.+)$/.exec(id);
      return {
        id,
        date: m ? m[1] : '',
        time: m ? m[2] : '',
        slug: m ? m[3] : '',
        title: firstHeading(path.join(dir, name)),
      };
    });
}

// readActivity = open ONE activity by id (spec.md §8). Returns
// { id, title, bytes, lines, content } or null. PATH-CONFINED: a non-kebab / traversal
// id is rejected before touching the filesystem (ACTIVITY_ID_RE), and the resolved
// path's directory must be exactly wiki/activities/ (the belt-and-suspenders backstop).
// Read-only.
export function readActivity(wikiRoot, id) {
  if (typeof id !== 'string' || !ACTIVITY_ID_RE.test(id)) return null;
  const dir = path.resolve(wikiRoot, 'activities');
  const file = path.resolve(dir, `${id}.md`);
  if (path.dirname(file) !== dir) return null; // containment backstop
  let content;
  try {
    content = fs.readFileSync(file, 'utf8');
  } catch {
    return null; // no such activity
  }
  return {
    id,
    title: headingOf(content),
    bytes: Buffer.byteLength(content, 'utf8'),
    lines: content.split('\n').length,
    content,
  };
}

// The model the --http view and /api/status render from (spec.md §9/§19.3): the dashboard
// counts+charts + the timeline. A pure function of the wiki files — no clock, no random.
// Loop #14: `stats` is rewired from computeStats to computeDashboard, so both the App-tool
// path (status_dashboard) and the --http path carry the three chart aggregates. (The five
// counts stay at the top level of `stats`, so every prior assertion holds unchanged.)
export function buildModel(wikiRoot) {
  return {
    stats: computeDashboard(wikiRoot),
    activities: listActivities(wikiRoot),
  };
}

// --- loop #12: open ANY wiki doc by a ref (spec.md §15.2) ---
// resolveDoc/getDoc are NEW; everything above (computeStats / listActivities /
// readActivity / buildModel) is UNCHANGED. Both are pure read-only.

// A ref is a path relative to wiki/ with the .md omitted (the [[wikilink]] shape, e.g.
// `index`, `concepts/llm-wiki`, `skills/lint`, `activities/<id>`). UNTRUSTED input is
// confined: the charset allowlist forbids '/', '\', backtick, space, NUL at the leading
// position and bans any '..'/empty segment, so traversal is rejected before any fs access;
// the resolved path must then be contained in wiki/ (the belt-and-suspenders backstop).
const DOC_REF_RE = /^[A-Za-z0-9][A-Za-z0-9._/-]*$/;

export function resolveDoc(wikiRoot, ref) {
  if (typeof ref !== 'string' || !DOC_REF_RE.test(ref)) return null;
  if (ref.split('/').some((seg) => seg === '..' || seg === '')) return null;
  const root = path.resolve(wikiRoot);
  // Try <ref>.md, then <ref>/SKILL.md (a skill page lives at <name>/SKILL.md, not <name>.md).
  for (const rel of [`${ref}.md`, path.join(ref, 'SKILL.md')]) {
    const file = path.resolve(root, rel);
    if (!file.startsWith(root + path.sep)) continue; // containment backstop
    try {
      if (fs.statSync(file).isFile()) return file;
    } catch {
      // not there — try the next candidate
    }
  }
  return null;
}

// getDoc = resolveDoc + read -> { ref, path, stem, title, bytes, lines, content } | null.
// `path` is the wiki-relative POSIX path; `stem` is the doc's logical name (last ref
// segment). Pure read-only.
export function getDoc(wikiRoot, ref) {
  const file = resolveDoc(wikiRoot, ref);
  if (!file) return null;
  let content;
  try {
    content = fs.readFileSync(file, 'utf8');
  } catch {
    return null;
  }
  const root = path.resolve(wikiRoot);
  return {
    ref,
    path: path.relative(root, file).split(path.sep).join('/'),
    stem: ref.split('/').pop(),
    title: headingOf(content),
    bytes: Buffer.byteLength(content, 'utf8'),
    lines: content.split('\n').length,
    content,
  };
}

// --- loop #13: enumerate ONE category's items (spec.md §17.1) ---
// listCategory is NEW; everything above (computeStats / listActivities / readActivity /
// buildModel / getDoc / resolveDoc) is UNCHANGED. It is a SECOND VIEW of exactly what
// computeStats (§3.1) counts, computed by an independent code path — so the smoke can
// assert the count<->list DRIFT gate: listCategory(cat).length === computeStats()[cat].
// Pure read-only; the output is sorted by `label` (canonical order — no readdir-order
// dependence), so two calls on an unchanged wiki return byte-identical arrays.

// The five categories listCategory understands (== the §3.1 count keys).
const CATEGORIES = ['activities', 'concepts', 'sources', 'skills', 'sprints'];

// *.md stems (filename without ".md") directly under a wiki subfolder, sorted. Mirrors
// countMarkdownFiles's domain (concepts/sources) as an enumeration.
function listMarkdownStems(wikiRoot, sub) {
  return safeReaddir(path.join(wikiRoot, sub))
    .filter((e) => e.isFile() && e.name.endsWith('.md'))
    .map((e) => e.name.slice(0, -3))
    .sort();
}

// Immediate subdirs of wiki/skills/ that contain a SKILL.md, sorted. Mirrors countSkills's
// domain EXACTLY (statSync follows symlinks, so reverse-linked project skills count) as an
// enumeration — so the drift gate (list length == countSkills) holds.
function listSkillNames(wikiRoot) {
  const skillsDir = path.join(wikiRoot, 'skills');
  return safeReaddir(skillsDir)
    .filter((e) => {
      const entry = path.join(skillsDir, e.name);
      let isDir = e.isDirectory();
      if (e.isSymbolicLink()) {
        try { isDir = fs.statSync(entry).isDirectory(); } catch { isDir = false; }
      }
      return isDir && fs.existsSync(path.join(entry, 'SKILL.md'));
    })
    .map((e) => e.name)
    .sort();
}

// Sort items by `label` ascending, with `ref` as a deterministic tiebreak (so two folders
// that share a basename still order stably). The canonical order of listCategory.
function byLabel(a, b) {
  if (a.label !== b.label) return a.label < b.label ? -1 : 1;
  return a.ref < b.ref ? -1 : a.ref > b.ref ? 1 : 0;
}

export function listCategory(wikiRoot, category) {
  if (!CATEGORIES.includes(category)) return null;
  let items;
  if (category === 'activities') {
    // Reuse the (unchanged) timeline enumeration; id is both the label and the recency key.
    items = listActivities(wikiRoot).map((a) => ({
      ref: `activities/${a.id}`, label: a.id, title: a.title, order: a.id,
    }));
  } else if (category === 'concepts' || category === 'sources') {
    const dir = path.join(wikiRoot, category);
    items = listMarkdownStems(wikiRoot, category).map((stem) => ({
      ref: `${category}/${stem}`,
      label: stem,
      title: firstHeading(path.join(dir, `${stem}.md`)),
      // No content timestamp for a concept/source page -> recency degrades to the label
      // (documented, spec §17.2). NEVER mtime (non-deterministic; would break §6).
      order: stem,
    }));
  } else if (category === 'skills') {
    const skillsDir = path.join(wikiRoot, 'skills');
    items = listSkillNames(wikiRoot).map((name) => ({
      ref: `skills/${name}`,
      label: name,
      title: firstHeading(path.join(skillsDir, name, 'SKILL.md')),
      order: name, // a skill page has no content timestamp -> recency degrades to the name
    }));
  } else {
    // sprints = every sprint.md under wiki/ (real dirs only) -> ref <reldir>/sprint; the
    // folder basename is timestamp-prefixed, so it doubles as label AND recency key.
    const root = path.resolve(wikiRoot);
    items = collectFiles(root, 'sprint.md', []).map((file) => {
      const dir = path.dirname(file);
      const reldir = path.relative(root, dir).split(path.sep).join('/');
      const folder = path.basename(dir);
      return { ref: `${reldir}/sprint`, label: folder, title: firstHeading(file), order: folder };
    });
  }
  return items.sort(byLabel);
}

// --- loop #14: read-only AGGREGATES for the three dashboard charts (spec.md §19.1) ---
// sprintStatusCounts / activitiesByDay / opCounts + computeDashboard are NEW; the data-access
// functions above (computeStats / listActivities / readActivity / getDoc / resolveDoc /
// listCategory) are UNCHANGED (buildModel's `stats` was rewired to computeDashboard, above).
// Each aggregate is a PARTITION of a count computeStats already derives, by an INDEPENDENT
// code path, so its Σ equals that count — the §19.1 drift gate "in three shapes" (Σ sprintStatus
// == sprints; Σ activitiesByDay == activities; Σ opCounts == activities), asserted in the smoke.
// computeDashboard layers on the existing functions and is the SINGLE SOURCE for the chart data.
// All pure read-only: node:fs/node:path only, no Date/Math.random/network/write; each output is
// in a canonical (sorted/fixed) order, so two calls on an unchanged wiki are byte-identical.

// op = the first '-'-segment of an activity slug. The PRESENTATION twin lives in render-html.js
// (the per-row chip); both are `slug.split('-')[0]`. The data `slug` itself has a single source
// (listActivities), so the chart's op tallies and the timeline's chips cannot diverge.
function opOf(slug) {
  return String(slug || '').split('-')[0] || '';
}

// A sprint is IN-PROGRESS iff its sprint.md has >=1 UNCHECKED checkbox ("- [ ]"), matched at a
// line start (leading whitespace allowed) so an inline "- [ ]" inside prose is NOT counted; else
// DONE (including the degenerate no-checkbox case). Reproducible by hand:
//   grep -lE '^[[:space:]]*- \[ \]' $(find wiki -name sprint.md)   -> the in-progress files.
const UNCHECKED_RE = /^[ \t]*- \[ \]/m;
export function sprintStatusCounts(wikiRoot) {
  let done = 0;
  let inProgress = 0;
  // Same domain countSprints counts: every sprint.md under wiki/ (real dirs only).
  for (const file of collectFiles(wikiRoot, 'sprint.md', [])) {
    let text = '';
    try { text = fs.readFileSync(file, 'utf8'); } catch { text = ''; }
    if (UNCHECKED_RE.test(text)) inProgress += 1;
    else done += 1;
  }
  // Fixed order, always BOTH statuses (a 0-count status is still listed) -> a stable shape, so
  // the donut degrades gracefully to one non-zero segment when all sprints are done.
  return [{ status: 'done', count: done }, { status: 'in-progress', count: inProgress }];
}

// Activities grouped by `date` (the leading YYYY-MM-DD), sorted by date ASCENDING (chronological).
// Derived from listActivities — the single source the timeline shows — so it cannot disagree.
export function activitiesByDay(wikiRoot) {
  const byDay = new Map();
  for (const a of listActivities(wikiRoot)) byDay.set(a.date, (byDay.get(a.date) || 0) + 1);
  return [...byDay.entries()]
    .sort((x, y) => (x[0] < y[0] ? -1 : x[0] > y[0] ? 1 : 0))
    .map(([date, count]) => ({ date, count }));
}

// Activities grouped by op (opOf(slug)), sorted by count DESCENDING then op ASCENDING (biggest
// bar first; the op-asc tiebreak keeps it deterministic). Derived from listActivities.
export function opCounts(wikiRoot) {
  const byOp = new Map();
  for (const a of listActivities(wikiRoot)) {
    const op = opOf(a.slug);
    byOp.set(op, (byOp.get(op) || 0) + 1);
  }
  return [...byOp.entries()]
    .sort((x, y) => (y[1] - x[1]) || (x[0] < y[0] ? -1 : x[0] > y[0] ? 1 : 0))
    .map(([op, count]) => ({ op, count }));
}

// The dashboard model: the §3.1 counts (TOP LEVEL, unchanged) + the three chart aggregates under
// `charts`. status_dashboard returns this (spec §19.3); buildModel uses it for the --http view.
export function computeDashboard(wikiRoot) {
  return {
    ...computeStats(wikiRoot),
    charts: {
      sprintStatus: sprintStatusCounts(wikiRoot),
      activitiesByDay: activitiesByDay(wikiRoot),
      opCounts: opCounts(wikiRoot),
    },
  };
}
