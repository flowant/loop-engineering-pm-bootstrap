# sprint #15 — 게이트된 편집(에딧 버튼 + md/다이어그램 저장) = m1 parity 마지막 조각

- **op**: build (코드 제품 확장 — read-only → **첫 쓰기**)
- **프로젝트**: [[projects/m1-mcp-app-dashboard/README]]
- **skill**: [[skills/build-mcp-tool]] (v6 → v7 dogfood 예정)
- **spec**: [[projects/m1-mcp-app-dashboard/sprints/2026-06-24-221131-gated-page-editing/spec]]
- **브랜치**: validate/run-3-1-3-2

## 목표
뷰어에서 **에딧 버튼**으로 md(+mermaid 펜스) 수정·저장. read-only invariant 를 처음으로 쓰기로 확장하므로
m1 의 **deny-by-default 게이트**(ALLOW_WRITE + path confine + frontmatter 서버권위 + sha 낙관동시성 + git/audit)를
그대로 따른다. 안 켜면 완전 읽기전용(byte 동등).

## 맥락 (recall)
- #14 까지: 읽기 도구 4(status_dashboard·status_list·status_item·status_category) 전부 read-only. smoke 104/104.
- 데이터레이어 `src/wiki-stats.js` read-only(LLM 0·network 0·write 0). 클라 App = vite-singlefile 번들(mountApp 라우터·
  event delegation). 순수 render(node:fs 0) 서버·클라 공유.
- m1 write 게이트 패턴(deny-by-default·explicit pathspec·sha 동시성) 미러.

## checkpoint (재개 지점)
- [x] C0 sprint #15 생성 + spec-first
- [x] C1 데이터레이어 read 확장(getDoc sha256/frontmatter/editBody·splitFrontmatter·sha256)
- [x] C2 src/save.js(savePage G2·G3·G4·G6 + buildGit*Args 순수)
- [x] C3 server.js status_page_save deny-by-default 등록(G1)
- [x] C4 클라 에디터 UI(probe·✎편집·textarea·preview·dirty·저장)
- [x] C5 빌드(vite) + smoke 갱신·검증(게이트 negative 실측·라운드트립)
- [x] C6 기록·회고·진화(activity·retro·build-mcp-tool v7·index·README)

## task 인덱스
- T1 [[projects/m1-mcp-app-dashboard/sprints/2026-06-24-221131-gated-page-editing/tasks/T1-data-read-extend]]
- T2 [[projects/m1-mcp-app-dashboard/sprints/2026-06-24-221131-gated-page-editing/tasks/T2-save-gates]]
- T3 [[projects/m1-mcp-app-dashboard/sprints/2026-06-24-221131-gated-page-editing/tasks/T3-server-gate-register]]
- T4 [[projects/m1-mcp-app-dashboard/sprints/2026-06-24-221131-gated-page-editing/tasks/T4-client-editor]]
- T5 [[projects/m1-mcp-app-dashboard/sprints/2026-06-24-221131-gated-page-editing/tasks/T5-build-smoke]]

## 로그 (프로세스 op 시간축)
- 2026-06-24-221131 `sprint` 생성 — #15 게이트된 편집. recall=#14 구조·m1 write 게이트. (checkpoint C0)
- 2026-06-24-221131 `task` spec-first 작성(spec.md) — 게이트 G1~G4·G6·write 계약·canWrite·에디터·verify_command. (C0)

## 결과
(C5/C6 완료 시 기록.)
