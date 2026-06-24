# sprint #9 — 대시보드 뷰 + 도구 2개 추가 (최소 대시보드 완성)

> 프로젝트 = [[projects/m1-mcp-app-dashboard/README]] · spec = [[projects/m1-mcp-app-dashboard/spec]] ·
> 직전 sprint = [[projects/m1-mcp-app-dashboard/sprints/2026-06-24-170740-bootstrap-mcp-dashboard/sprint]] (#8) ·
> 코드 = repo 루트 `services/m1-mcp-app-dashboard/`(위키 밖, §0.1). op = **build** (2회차) · 헤드라인.

## 목표 (scope-driven — smoke 3 도구 PASS 가 종료조건)
#8 MVP(stdio·도구 1개·뷰 없음) 위에 실제 m1 대시보드의 본질을 **최소로** 더한다:
1. **도구 2개 추가** → 총 3 도구:
   - `status_list` — activities 를 **op(event) 별로 그룹/정렬**해 리스트로 반환.
   - `status_item({id})` — activity .md 1개 **drill-down**(파싱 meta[title·op·timestamp·links] + 본문).
2. **대시보드 뷰(보이는 형태)** — 택(B) **로컬 `--http 127.0.0.1:PORT` 모드**. `GET /` = 같은 통계를
   렌더하는 **plain HTML 상태 페이지**(카운트 카드 + 인라인 SVG 막대 + op별 activity 표). 인라인 SVG/CSS
   only — **외부 CDN 0 · Cloudflare·터널·OAuth·인증·외부 네트워킹 0**. curl 로 검증 가능(더 단순).
3. **spec·verify·smoke 갱신** — spec 도구표 3개·verify 도구수 게이트 3·smoke = 3 도구 전부
   tools/list+tools/call PASS + http `GET /` 200·통계 포함.

## 맥락 (recall)
- #8 산출: 데이터레이어 `wiki-stats.js`(6키 결정론·LLM 0) · `build.js`(dist 게이트) · `server.js`(stdio
  McpServer, status_dashboard) · `smoke.js`(JSON-RPC). smoke PASS 8/8·verify 4/4 (실측).
- activity 파일에는 YAML frontmatter 가 없음 → op 는 **결정론 파생**(explicit `op = **X**` 라인 → title
  내 op 키워드 스캔 → slug 첫 토큰) 으로 grouping. (vocab = §8 op 어휘집.)
- build op **2회차**(#8·#9) → retro 에서 build-skill §6-5 자율 판정.

## checkpoint (재실행 안전)
- **C0** — sprint #9 생성(이 파일). ← 지금
- **C1** — spec-first 갱신(spec.md: 3 도구 매핑표 + view + verify_command 3 도구 게이트). Run 전.
- **C2** — 데이터레이어 확장(`wiki-stats.js`: `listActivities` + `getActivity`, 결정론).
- **C3** — 뷰 렌더 모듈(`render.js`: 인라인 HTML 대시보드 + item, SVG/CSS, CDN 0).
- **C4** — `server.js`: 3 도구 등록 + `--http` 모드(공유 데이터레이어).
- **C5** — `smoke.js` 확장(3 도구 JSON-RPC + http GET /) → **smoke PASS 실측**.
- **C6** — activity(5W1H) 기록 + [[index]] 갱신.
- **C7** — retro(대시보드 완성 검증 + **build-skill 판정**) + 진화.

## task 인덱스
- [[projects/m1-mcp-app-dashboard/sprints/2026-06-24-173259-dashboard-view-3-tools/tasks/T1-spec]] — spec-first 갱신
- [[projects/m1-mcp-app-dashboard/sprints/2026-06-24-173259-dashboard-view-3-tools/tasks/T2-build]] — 데이터레이어+렌더+서버+도구
- [[projects/m1-mcp-app-dashboard/sprints/2026-06-24-173259-dashboard-view-3-tools/tasks/T3-smoke-activity]] — smoke 3도구+http 검증 + activity
- [[projects/m1-mcp-app-dashboard/sprints/2026-06-24-173259-dashboard-view-3-tools/tasks/T4-retro]] — retro + build-skill 판정

## 로그 (프로세스 op 시간축 — checkpoint)
- `2026-06-24-173259` **sprint** 생성(C0) — #9, 목표=뷰+도구2개, build 2회차. recall: #8 산출·op 파생 결정.
- `~173300` **task** T1(C1) — spec-first 갱신(Run 전): 3 도구 계약 + 뷰 + verify_command 5개.
- `~173500` **task** T2(C2~C4) — 데이터레이어(listActivities·getActivity) → render.js → server.js(3 도구+--http). 단계별 커밋.
- `~174000` **task** T3(C5~C6) — smoke 2부 확장 → **SMOKE PASS 22/22**·verify 5/5·게이트 negative 실측 → activity 5W1H + index.
- `~174100` **build**(헤드라인) — [[activities/2026-06-24-174048-build-dashboard-view-3-tools]] (op=build 2회차).

## 결과
- **목표 달성**: 도구 3개(status_dashboard·status_list·status_item) + **로컬 HTTP plain-HTML 대시보드 뷰**
  = 최소 대시보드 완성. **smoke PASS 22/22 · verify_command 5/5 · curl GET / 200**(실측). 종료조건 충족.
- **대시보드 뷰(보이는 형태)**: `--http 127.0.0.1:PORT` GET / → 인라인 SVG 막대 + 카운트 카드 6 + activity
  op별 표(/item drill-down 링크). 외부 CDN/네트워킹 0. curl 200·6986B 로 "보임" 실측(가짜 PASS 0).
- **build-skill 판정**: **생성**(skill [[skills/build-mcp-tool]]). build 2회차(#8·#9)에서 핵심 절차가 손-재발명
  없이 동일 반복 → §6-5 자율 트리거 충족(ingest #2·query #5 선례와 동형). 상세 = 회고 절.
- **매뉴얼 갭**: G15(뷰 전송 모드 선택 기준 미문서) · G16(build 2회차→skill §6-5, 이번에 닫음). 상세 = 회고 절.

## 회고 (C7)
**목표 달성 검증**: 도구 3개 + 로컬 HTTP plain-HTML 대시보드 뷰 = 최소 대시보드 완성. 종료조건(smoke 3 도구
PASS) 충족 — **smoke 22/22 · verify 5/5 · curl GET / 200 · 게이트 negative(503/isError)** 전부 실측. 빠른 lint
(끊긴 링크·index 정합·위키 안 코드 0) 통과.

**build-skill §6-5 판정 → 생성([[skills/build-mcp-tool]])**. 근거: build op 2회차(#8 MVP·#9 뷰+도구2)에서
**핵심 절차가 손-재발명 없이 동일 반복**됨 — ① 코드 위키 밖(`services/`) · ② 결정론 데이터레이어(LLM 0·read-only) ·
③ 빌드 게이트(existsSync) · ④ registerTool+게이트 · ⑤ smoke=코드의 lint(stdio JSON-RPC, **고정 숫자 아닌 동치**) ·
⑥ spec-first(verify_command). #9 의 뷰(render.js+--http)는 이 핵심 위에 **얹은 확장**이지 재발명이 아니었다.
∴ 자율 트리거(같은 성격 작업 2회+ skill 없이) 충족 — ingest(#2→skill)·query(#5→skill) 와 동형. (refactor 는
아직 1회차[#7]라 미생성인 것과 대비 — 정직.) skill 은 핵심을 정형화하고 뷰를 "선택 확장"으로 표기.

**매뉴얼 갭**:
- **G15 (신규·열림) — 뷰/전송 모드 선택 기준 미문서**: 정본·schema 모두 코드 제품의 *전송/뷰* 형태(stdio vs
  로컬 HTTP vs UI 리소스 A) 선택 기준을 안 줌. 이번 (B) 로컬 HTTP 채택은 "로컬·검증 용이(curl)" 휴리스틱(에이전트
  판단). build op 의 하위 규약 → 정본 보고만(schema 도 미명문, build-mcp-tool skill 절차 4 에 "선택 뷰"로 1차 포착).
- **G16 (닫음) — build 2회차 → skill §6-5**: build 도 ingest/query 와 동일하게 2회차에 자율 skill 화됨을 이번에
  실증·확정. §6-5 자율 트리거가 **위키유지 op 뿐 아니라 코드빌드 op(build)에도 동일 적용**됨이 확인됨(매뉴얼
  §2.5 가 op 종류를 가리지 않는다는 점 — 정본 보고만).

**진화**: [[skills/build-mcp-tool]] 생성(공통 skill, `.claude/skills` 심볼릭으로 자동 발견 확인) + [[index]] 등록.

## 결과 요약 (실측)
- 도구 3개(status_dashboard·status_list·status_item) + 로컬 HTTP 대시보드 뷰. smoke **22/22** PASS.
- live 데이터(재빌드): `{sprints:9, activities:10, skills:4, concepts:7, sources:3, projects:1}`.
- 진화: build-mcp-tool skill 생성(build 2회차 §6-5). 갭: G15 열림·G16 닫음.
