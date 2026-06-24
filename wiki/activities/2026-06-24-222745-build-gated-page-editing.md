# build — 게이트된 편집(에딧 버튼 + md/다이어그램 저장): read-only → 첫 쓰기, m1 parity 도달

- **op**: build (코드 제품 확장 — sprint #15, build 8회차)
- **when**: 2026-06-24-222745
- **who/where**: 운영 에이전트 · `services/m1-mcp-app-dashboard/`(코드, 위키 밖 §0.1) ↔
  [[projects/m1-mcp-app-dashboard/sprints/2026-06-24-221131-gated-page-editing/sprint]](위키 아티팩트)
- **skill**: [[skills/build-mcp-tool]] (v6 → **v7 dogfood**)

## what / why (사람 프롬프트 = verbatim 요지)
"뷰어에서 **에딧 버튼**으로 md(+mermaid 다이어그램) 수정·저장. read-only invariant 를 처음으로 쓰기로 확장하므로
m1 의 **deny-by-default 게이트**를 그대로 따른다(안전 최우선). (1) 쓰기 도구 `status_page_save({ref,body,baseSha256,commit?})`
= G1 deny-by-default 등록·G2 경로 confine·G3 frontmatter 서버권위·G4 sha256 낙관 동시성·G6 explicit-pathspec git/audit.
(2) 클라 App 편집 UI = canWrite 프로브·✎편집·textarea·라이브 미리보기·dirty 가드·저장. (3) 읽기전용 보존(안 켜면 도구·에딧 0)."

## how (한 일 — LLM 응답 요약)
spec-first(spec.md: 게이트 6점·write 계약·canWrite·에디터·verify_command) 후 단계별:
1. **데이터레이어 read 확장**(`wiki-stats.js`, read-only 불변): `sha256`(node:crypto)·`splitFrontmatter`(무손실
   `frontmatter+body===content`)·`getDoc` 에 `sha256`·`frontmatter`·`editBody` 추가. `getActivity` 불변(기존 동치 보존).
2. **유일한 writer `src/save.js`**(wiki-stats read-only 와 **격리**): `savePage` 가 게이트 전부 통과 후에만 `writeFileSync` —
   **G2** resolveDoc + `realpathSync` 심링크 confine(`..`·위키 밖·비-`.md` 거부=path) · **G3** 디스크 frontmatter
   verbatim 재부착(클라 body 의 가짜 `---` 는 body 로 흡수) · **G4** baseSha256 != 디스크 sha → conflict(쓰기 전) ·
   **G6** `dist/save-audit.jsonl`(gitignored) audit + `commit:true` 시 변경 파일만 **explicit pathspec**(`git add -- <rel>`,
   **`add -A` 금지**·`buildGit*Args` 순수). 기본 `commit:false`.
3. **server.js G1 deny-by-default**: `allowWrite = ALLOW_WRITE==="1" && !http` 일 때만 `registerTool("status_page_save")`
   → 안 켜면 `tools/list` 에 **부재**(읽기전용 안전 기본). 반환 `{ok,bytesAfter,sha256After,committed}`|`{ok:false,reason}`.
4. **클라 에디터 UI**(`render-html.js`·`app-runtime.js`·dashboard/list.js): `probeCanWrite`(거부될 save 호출→존재=true·
   throw=false) → canWrite 일 때만 `✎ 편집`. 편집=in-place textarea(editBody)+**디바운스 라이브 미리보기**(md+mermaid,
   preview pane 만 갱신=textarea 포커스 보존)·frontmatter read-only 표시·저장 후 재로드·실패 reason·**dirty 가드**(미저장
   나가기 confirm). 인라인 핸들러 0(CSP)=번들 event delegation(`data-edit`·`data-edit-save`·`data-edit-cancel`).
5. **빌드**(vite singlefile 재빌드) + **smoke 확장·검증**.

## result (실측 — 정직)
- **smoke 104 → 121/121 PASS**(+17). 게이트 negative **실제 거부 실측**:
  - **gate OFF**(ALLOW_WRITE 미설정) = `tools/list` **4도구**(status_page_save 부재, 읽기전용 기본).
  - **gate ON**(env ALLOW_WRITE=1) = **5도구** · **라운드트립 무손실**(editBody 그대로 저장 → sha **불변**, byte-동일) ·
    **실제 편집**(수정 body → 재로드 editBody==수정본) · **conflict 거부**(잘못된 baseSha → ok:false·파일 불변) ·
    **path 거부**(`../` 탈출 → ok:false reason path) · **G3 frontmatter 서버권위**(주입한 `name:HACKED` 무효 →
    디스크 `name:probe` 보존·HACKED 는 body 로) · **audit** JSONL 마지막 줄(ref·sha256After).
  - **단위(U)**: splitFrontmatter 무손실(유/무)·sha256 결정론·**git args explicit pathspec**(`--`·rel·**`-A`/`.` 부재**).
  - **번들 #15 흔적**(dashboard·list): status_page_save·data-edit-textarea·data-edit-save · 외부 리소스 참조 **0**.
  - **http 읽기전용**: GET /item 에 `data-edit` 부재(write 도구 없음).
  - 검증용 임시파일 `.smoke-write-probe.md`(카운트 미집계 위치) 생성·`finally` 삭제 → **실제 위키 무변경**(git clean).
- **자기참조 라이브 동특성(#14 계승)**: 이 activity 기록이 activities 15→16 perturb. 동치 게이트가 등식(Σ==카운트)이라
  smoke 는 두 상태 모두 PASS(빌드 재실행 후 확인).
- **정직 경계**: `commit:true`(실 git 커밋)는 **히스토리 오염 방지로 smoke 가 안 돌림** → explicit-pathspec 불변은
  `buildGit*Args` 순수 단위 + audit 로 증명(smoke 가 커밋을 만들지 않음). App iframe 실렌더·실제 편집 클릭은 **사용자
  영역**(#10~#14 계승) — 서버는 도구·UI 리소스 노출까지 실측.
- **m1 parity 도달**: 읽기 도구 4 + **게이트된 쓰기 1** = m1 의 deny-by-default 편집 feature set 미러 완성.

## 사용자가 편집하려면 (안내)
Claude Desktop config 의 이 MCP 서버 항목에 `"env": { "ALLOW_WRITE": "1" }` 추가 → `npm run build` 재빌드 → 재시작.
그러면 status_page_save 가 등록되고 뷰어에 `✎ 편집` 이 뜬다. 안 켜면 완전 읽기전용(m1 의 `MCP_ALLOW_WRITE` 동형).

## 매뉴얼 갭 (정본 보고만 — 정본 수정 권한 밖)
- **G19(신규)**: 빌드한 **코드 제품이 위키를 쓰기(편집)** 할 때의 안전 규약(deny-by-default 게이트 패밀리)이 정본
  `MANUAL.ko.md`·schema `CLAUDE.md` 에 없음. §0.1·§6(build)·§8 은 코드 제품을 **위키를 read-only 노출**하는 것으로 전제
  (status). 코드가 위키를 **편집**하면(빌드 op 와 ingest/refactor 위키 쓰기의 수렴) frontmatter 서버권위·sha 동시성·
  경로 confine·explicit-pathspec git 같은 쓰기-안전 계약이 필요 → schema 에만 명문화 권고(정본 보고). §10 정직은
  "쓰기 0"/재실행 안전을 말하나 **게이트된 쓰기 패턴**은 미정의.

## 관련
- [[projects/m1-mcp-app-dashboard/sprints/2026-06-24-221131-gated-page-editing/sprint]] ·
  [[projects/m1-mcp-app-dashboard/sprints/2026-06-24-221131-gated-page-editing/spec]] ·
  [[skills/build-mcp-tool]](v7) · [[projects/m1-mcp-app-dashboard/README]] ·
  직전 = [[activities/2026-06-24-215349-build-inline-svg-charts]](#14 차트) · [[index]]
