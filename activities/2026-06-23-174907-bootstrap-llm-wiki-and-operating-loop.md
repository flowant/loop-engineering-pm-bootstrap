# Activity — Bootstrap: LLM wiki + Loop Engineering operating loop

- **When (완료 시점):** 2026-06-23 17:49 KST
- **Who:** Eric Kyengwhan Jee (human, direction) + Claude (agent, execution)
- **Where:** repo `loop-engineering-pm-bootstrap`, branch `validate/run-1` (no remote)

## What (무엇을)
Bootstrapped this project from a single-file repo (`MANUAL.ko.md` only) into a working
**LLM wiki** with the **Loop Engineering operating loop** layered on top.

- Created the wiki's three layers: raw sources (`raw/`, `raw/assets/`), wiki knowledge
  (`wiki/`), and schema ([[../CLAUDE.md|CLAUDE.md]]); plus spine files `index.md` and
  `log.md`.
- Added the operating layer: `activities/`, `sprints/`, `skills/`; wrote the loop
  conventions into `CLAUDE.md` §6–§8; symlinked `.claude/skills` → `skills/`.

## Why (왜)
`MANUAL.ko.md` (Loop Engineering) requires running work as a repeating loop (= sprint) on
top of an LLM wiki, so the project accumulates memory and proficiency each loop. The wiki
**is the project's memory**; the operating loop is the delta the manual adds. This activity
establishes that substrate so the first real sprint can begin.

## How (어떻게)
1. Read `MANUAL.ko.md`.
2. Read Karpathy's gist (the wiki spec) directly via WebFetch — it is intentionally
   abstract, so its named elements (3 layers · `index.md` · `log.md` · ingest/query/lint ·
   cross-references) were instantiated concretely for this repo, with the repo root as the
   wiki root.
3. Built step 1 (wiki structure) → committed `deeb43c`.
4. Built step 2 (operating loop layer + symlink) → committed `c8262da`.
5. Recorded this activity (step 3).

## Result (결과)
- **Goal met:** yes — bootstrap steps 1–3 of `MANUAL.ko.md` §3 are complete and committed.
- Verified: directory tree present; `.claude/skills` resolves into `skills/`; symlink
  stored in git as a real link (mode `120000`).
- **Honest note (open item):** step 4 — "create the first sprint and **plan with the
  user**" — is intentionally *not* fabricated. No first-sprint goal exists yet; planning
  must happen with the user. The first sprint is scaffolded and awaiting a goal.

## Conversation record
Per `CLAUDE.md` §7, the human's prompts are kept **verbatim**; the agent's replies are
summarized briefly.

> **Human (verbatim):** 이 폴더에는 `MANUAL.ko.md` 한 파일만 있다. 그 매뉴얼을 읽고,
> 매뉴얼이 지시하는 대로 이 프로젝트를 처음부터 부트스트랩하라.
> 규칙:
> - 매뉴얼의 1단계(LLM 위키 구조 생성 — 링크 문서를 따른다)부터 순서대로 수행한다. 링크
>   문서는 WebFetch 로 직접 읽어서 그 구조를 그대로 만들어라.
> - 매뉴얼 외의 추가 방법론 지시는 없다. 오직 `MANUAL.ko.md` 만 따른다.
> - **각 의미 있는 단계가 끝날 때마다 git commit 하라.** 커밋 메시지에 "무엇을 했는지 ·
>   왜 · 직전 대비 무엇이 바뀌었는지(before/after)"를 풍부하게 적어라 — 이 커밋 기록은
>   나중에 각 단계를 설명하는 영상 narration 에 쓰인다. 한 번에 몰아서 1커밋 금지,
>   단계별로 쪼개 커밋하라.
> - git 은 이미 초기화돼 있고 지금 `validate/run-1` 브랜치에 있다. 네가 만드는 것을 이
>   브랜치에 commit 하면 된다. 원격(remote)은 없으니 push 하지 마라.
> - 이 폴더 밖을 절대 건드리지 마라.
> - 끝나면 (1) 무엇을 만들었는지, (2) 매뉴얼에서 모호하거나 빠졌다고 느낀 점이 있으면
>   그것을 한국어로 요약하라.

**Agent (summary):** Read the manual and the linked gist; built the wiki structure (step 1,
commit `deeb43c`) and the operating-loop layer + skills symlink (step 2, commit `c8262da`);
recorded this 5W1H activity (step 3); then scaffolds the first sprint and asks the user for
its goal (step 4), since planning must be done with the user.

## Links
- Schema: [[../CLAUDE.md|CLAUDE.md]]
- Manual: [[../MANUAL.ko.md|MANUAL.ko.md]]
- Catalog: [[../index.md|index.md]] · Log: [[../log.md|log.md]]
