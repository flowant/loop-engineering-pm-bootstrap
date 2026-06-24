# T1 — namespace 정식화 + schema(코드↔위키 분리) + .gitignore

> sprint [[projects/m1-mcp-app-dashboard/sprints/2026-06-24-170740-bootstrap-mcp-dashboard/sprint]] · checkpoint C1·C2.

## 목표
첫 프로젝트 namespace 를 정식화하고, 코드가 위키 밖 `services/` 에 산다는 분리를 schema 에 박는다.

## 한 것
- `projects/m1-mcp-app-dashboard/README.md`(목표·코드/위키 분리·구조·MVP 대상·상태) + [[index]] Projects 절 등록(첫 프로젝트).
- `CLAUDE.md` §0 에 `services/` 계층 + **§0.1 코드↔위키 분리 절** 신설(코드=`services/<id>/`·위키=`wiki/projects/<id>/`·검증 게이트 이원화 lint↔smoke·매뉴얼 갭 보고).
- §1 디렉터리 맵에 `services/`·`.gitignore` 추가. §8 op 어휘집에 **build**(헤드라인) 추가, 시간축 스캔 glob 에 `projects/*/sprints/*/` 포함(§8·§9).
- repo 루트 `.gitignore` 생성(node_modules·dist·.obsidian·.DS_Store) — `.obsidian` 오커밋 구조적 차단.

## 결과 (검증)
- `git status` 에서 `.obsidian/` 가 `!!`(ignored) — 오커밋 위험 제거. ✓
- [[index]] Projects 절 "아직 없음" placeholder → 첫 프로젝트 항목. ✓
