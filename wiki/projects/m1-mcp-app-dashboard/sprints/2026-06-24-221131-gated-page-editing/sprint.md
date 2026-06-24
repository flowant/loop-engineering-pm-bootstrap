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
- 2026-06-24-221131 `task` spec-first(spec.md) — 게이트 G1~G4·G6·write 계약·canWrite·에디터·verify_command. (C0)
- 2026-06-24-221131 `task` C1~C3 — 데이터레이어 read 확장(getDoc sha256/frontmatter/editBody)·save.js(게이트 전부,
  15/15 단위)·server deny-by-default(OFF=4·ON=5 실측). (C1~C3, 각 commit)
- 2026-06-24-222745 `build` 헤드라인 → activity [[activities/2026-06-24-222745-build-gated-page-editing]].
  클라 에디터 UI + vite 재빌드 + smoke 104→121/121. (C4~C5)
- 2026-06-24-222745 `retro` 종합 검증·매뉴얼 갭 합성 + `skill` build-mcp-tool v7 dogfood. (C6)

## 결과
- **달성**: 게이트된 편집 = m1 parity 마지막 조각 완성. 읽기 4도구 + **게이트된 쓰기 1**(status_page_save).
- **산출물**(코드, services/): `src/save.js`(유일 writer·게이트 G2~G4·G6) · `wiki-stats.js` read 확장(sha256·split·
  getDoc edit 필드) · server G1 deny-by-default · 클라 에디터(probe·textarea·디바운스 preview·dirty·저장).
- **검증**: smoke **121/121 PASS**. 게이트 negative **실측**(OFF=도구0·conflict 거부·path 거부)·라운드트립 무손실
  (sha 불변)·G3 frontmatter 서버권위·audit·git args(add -A 부재 단위). verify_command 전부 통과. git clean(임시파일
  finally 삭제·실위키 무변경).
- **됐/안됐(정직)**: 됐 = 서버측 게이트·라운드트립·negative 전부 실측 PASS. 안 한 것(정직 경계) = `commit:true` 실 git
  커밋은 히스토리 오염 방지로 smoke 비주장(buildGit*Args 단위+audit 로 증명) · App iframe 실렌더/실제 편집 클릭은
  사용자 영역(#10~#14 계승). 매뉴얼 갭 **G19 신규**(코드 제품의 위키 쓰기 안전 규약 미정의 — 정본 보고만).
- **skill**: build-mcp-tool **v7 dogfood**(핵심 불변 ①~⑤ **8회 연속** 무변경 — read 측 그대로·쓰기는 격리된 게이트
  모듈로 추가). 새 절 = deny-by-default 쓰기 게이트 패밀리(G1~G4·G6)·canWrite 프로브·게이트 negative smoke.
