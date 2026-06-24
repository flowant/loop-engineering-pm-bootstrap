# T2 — src/save.js (savePage 게이트 G2·G3·G4·G6)

- `savePage(repoRoot,{ref,body,baseSha256,commit})`: resolveDoc + realpathSync confine(G2 path) → 디스크 sha 비교(G4 conflict)
  → 디스크 frontmatter 재부착(G3) → writeFileSync → audit JSONL(dist/save-audit.jsonl) → commit:true 면 explicit pathspec git(G6).
- `buildGitAddArgs`/`buildGitCommitArgs` 순수 export(`--`·rel 포함·`-A` 금지) — smoke 단위검증.
- 유일한 writer. LLM/네트워크 0(writeFileSync·git 로컬만). 가짜 ok 금지: 거부는 실제 ok:false.
