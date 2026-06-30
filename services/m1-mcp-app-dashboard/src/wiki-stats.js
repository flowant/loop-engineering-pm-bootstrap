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

function safeReaddir(dir) {
  try {
    return fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return []; // missing folder -> count 0, never throw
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
