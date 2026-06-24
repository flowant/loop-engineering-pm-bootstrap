# CLAUDE.md — Loop Engineering 위키 schema (운영 지침)

이 파일은 **schema 계층**이다(gist 3계층 raw/wiki/schema 중 세 번째). 이 레포에서
일하는 LLM 에이전트가 위키를 **규율 있게 유지하는 방법**을 정의한다. 정본 두 개를
복제하지 않고 가리킨다:
- 방법론 정본 → `MANUAL.ko.md` (Loop Engineering: 운영 루프 + 폴더 델타)
- LLM 위키 패턴 정본 → `raw/llm-wiki-karpathy.md` (3계층·ingest/query/lint·index/log)

여기 적힌 것은 그 둘을 **이 레포에 맞게 구체화한 구체 규약**(폴더명·파일 포맷·문법)이다.
규약과 본문이 충돌하면 본문(MANUAL.ko.md)이 우선한다.

---

## 0. 3계층 (어디에 무엇이 사는가)
- `raw/` — 외부 원본 소스. **불변**(읽되 고치지 않음). source of truth.
- `wiki/` — LLM 소유 위키 트리. 활동·스프린트·skill·concept·프로젝트 **위키 아티팩트**(markdown)가
  **전부 여기** 산다. 위키가 곧 워크스페이스의 기억이다.
- `services/` — 프로젝트가 빌드한 **코드 제품**. 위키 콘텐츠가 **아니다**(§0.1). (sprint #8, build op 에서 신설.)
- `CLAUDE.md`(이 파일) — schema. 구조·규약·워크플로.

### 0.1 코드 ↔ 위키 분리 (★ 위키 안에 코드 두지 마라 ★) — sprint #8(build op)
메서드론이 위키 유지(ingest/query/lint/refactor)를 넘어 **코드 제품 빌드**로 확장될 때의 위치 규약:
- **코드** = repo 루트 **`services/<project-id>/`** (자유 구조: `src/`·`package.json`·`scripts/`·`dist/` 등).
  **`wiki/` 안에 코드를 절대 두지 않는다.** 빌드 산출물(`dist/`)·의존성(`node_modules/`)은 `.gitignore`(커밋 금지).
- **위키 아티팩트(markdown)** = `wiki/projects/<project-id>/` (spec·README·sprint·concept — 코드가 아닌 기록).
- **같은 project-id 로 짝**: 코드 `services/<id>/` ↔ 위키 `wiki/projects/<id>/`. (ponderloft 정통
  코드 `services/<biz>/<type>/<name>/` vs 위키 `wiki/businesses/<biz>/` 의 PoC 판.)
- **검증 게이트 이원화(같은 정직 원리·다른 게이트)**: 위키 페이지 = **lint/round-trip**(§7) · 코드 = **smoke/결정론**
  (`npm run smoke` 등 JSON-RPC·existsSync — §6 build 절). 둘 다 §10 정직(가짜 PASS 금지)에 묶인다.
- **매뉴얼 갭(보고)**: 정본 `MANUAL.ko.md` 는 코드 제품의 위치(services/)·코드/위키 분리·build 게이트를
  모른다(위키 유지만 전제) → schema(이 파일)에만 명문화. 정본 수정 권한 밖(보고만, G10/G9 와 동형 처리).

## 1. 디렉터리 맵
```
<repo-root>/
├── CLAUDE.md                  # schema (이 파일)
├── MANUAL.ko.md               # 방법론 정본
├── .gitignore                 # node_modules·dist·.obsidian 제외 (sprint #8)
├── raw/                       # 외부 원본 (불변)
├── services/    (lazy)        # 프로젝트 코드 제품 (위키 밖 — §0.1)
│   └── <project-id>/          #   코드 ↔ wiki/projects/<project-id>/ 위키 아티팩트와 짝 (sprint #8)
├── .claude/skills → wiki/skills   # 심볼릭 링크 (skill 발견)
└── wiki/
    ├── index.md               # 내용 카탈로그 (spine, 내용 축)
    ├── activities/            # 시간순 단일 타임라인 (spine, 시간 축; 파일명=타임스탬프, log.md 대체 §7-sprint#7)
    ├── skills/                # 공통 skill (.claude/skills 의 실대상)
    ├── projects/<project-id>/ # 프로젝트별 격리 namespace (위키 아티팩트만 — 코드는 services/)
    ├── concepts/   (lazy)     # 공통 개념
    ├── sources/    (lazy)     # 공통 외부 자료 정리
    └── sprints/    (lazy)     # 공통 sprint
```
**lazy** = 미리 만들지 않고 처음 필요할 때 만든다. 부트스트랩 필수 폴더는
spine(index 내용축 · activities 시간축)·skills/·projects/·raw/ 뿐. (`services/` 는 첫 코드 제품 빌드 시
생성 — sprint #8. 시간순 로그는 별도 `log.md` 파일이 아니라 activities 파일명 타임스탬프로 — sprint #7
에서 log.md 폐지·흡수. §8 참조.)

## 2. 위키링크 문법
- 형식: `[[<wiki/ 루트 기준 경로, 확장자 없이>]]`. 예: `[[index]]`,
  `[[activities/2026-06-23-203734-bootstrap]]`, `[[skills/<name>]]`,
  `[[projects/<project>/concepts/<name>]]`.
- **소속을 경로로 명시**: 공통 = `[[skills/..]]`·`[[concepts/..]]`, 프로젝트 전용 =
  `[[projects/<project>/..]]`. (Obsidian 호환.)
- 페이지를 만들거나 옮기면 들어오는 링크와 [[index]] 를 함께 갱신한다.

## 3. 공통 폴더 규칙 (§MANUAL 2.2)
- `wiki/{skills,concepts,sources}` = **프로젝트 무관 공통 자산**.
- `wiki/activities/` = **단일 활동 타임라인** (공통+모든 프로젝트가 한 흐름).
- 세부·카테고리 폴더는 **필요해질 때** 만든다.
- **기본 = 프로젝트 전용.** 같은 자산을 **2개 이상 프로젝트가 쓰면 공통으로 승격**.

## 4. 프로젝트 namespace 규칙 (§MANUAL 2.3)
- `wiki/projects/<project-id>/` (kebab-case). 구조 = `{skills,concepts,sources,sprints}/`
  + `README.md`. 하위는 lazy, 추가 폴더 가능.
- **cross-project import 금지** — 한 프로젝트는 다른 프로젝트 폴더를 직접 참조하지 않는다.
- cross-link 시 §2 경로 prefix 로 소속 명시.

## 5. skill 발견 (§MANUAL 2.4)
- `wiki/skills/` 를 CLI 툴의 skill 탐색 위치에 심볼릭 링크로 노출. 이 레포 = Claude Code →
  `.claude/skills → ../wiki/skills` (상대 링크).
- **공통 skill**: 실파일을 `wiki/skills/<name>/SKILL.md` 에.
- **프로젝트 전용 skill**: 실파일은 `wiki/projects/<project>/skills/<name>/` 에 두고,
  `wiki/skills/<name> → ../projects/<project>/skills/<name>` **역 심볼릭 링크**로 공통
  위치에 노출(툴이 바로 invoke). 이름 충돌 시 프로젝트 것은 `<project>-<name>`.

## 6. 운영 루프 = sprint (§MANUAL 2.5) — **일을 시작하면 제일 먼저 sprint 생성**
공통이면 `wiki/sprints/<YYYY-MM-DD-HHMMSS-slug>/`, 프로젝트 전용이면
`wiki/projects/<project>/sprints/<...>/`. 계획은 sprint 밖이 아니라 **sprint 안에서 사용자와** 세운다.

1. **계획** — sprint 안에서 목표를 사용자와 합의 → **recall**(§9) → 작업을 **단일 컨텍스트
   (1M 토큰)를 넘지 않는 task 로 분할**. 분량이 크면 에이전트 팀(병렬 fanout)·워크플로로
   분담하고 본체는 경로·짧은 상태만 회수.
2. **실행** — task 처리. `sprint.md`(목표·맥락·checkpoint·task 인덱스·로그·결과) +
   `tasks/T<N>-*.md`. 끊겨도 **checkpoint 로 재개**. scope-driven(기간 아님 — 목표 달성 시 종료).
3. **기록(activity)** — §8 activity 포맷으로 완료 시점에 기록.
4. **회고(retro)** — sprint 종료 시 종합 검증·평가(목표 달성·산출물·됐/안됐) → activity 를
   훑어 교훈을 위키 지식 페이지(concepts 등)로 합성.
5. **진화(skill)** — skill 생성/수정(§8)은 **두 경로**로 촉발된다(이 레포 구체화):
   - **(1) 자율** — 회고에서 **같은 성격 작업을 2회+ skill 없이 했으면** 에이전트가 스스로 생성(정본
     `MANUAL.ko.md` §2.5 가 문서화하는 경로). 시연: [[skills/ingest-source]](#2)·[[skills/query-synthesize]](#5).
   - **(2) 사람-지시** — 사람이 "이 기능을 skill 로 만들어"라고 **명시 지시**하면 2회+ 자율 트리거를 기다리지
     않고 생성. 시연: [[skills/lint]](#6, 사람-지시). **갭(정직)**: 정본 `MANUAL.ko.md` §2.5 는 현재 경로 (1)
     자율만 문서화하고 (2) 사람-지시는 빠져 있다 → 매뉴얼 갭(정본 수정은 안 하고 보고만; 이 schema 에만 명문화).

**루프가 도는 이유**: 다음 sprint 의 recall 이 이전 activity·회고·skill 을 끌어와 매 루프
숙련도가 누적된다(compounding). 이것이 목적.

## 7. gist 운영(보강) — ingest / query / lint
- **ingest**: `raw/` 에 소스 추가 → 읽고 → 요약 페이지(`sources/` 또는 프로젝트 `sources/`)
  작성 → 관련 페이지 갱신 → [[index]] 갱신 → activity(§8) + 소속 sprint.md 로그 절에 `ingest` 기록.
- **query**: [[index]] 먼저 읽고 관련 페이지로 → 인용과 함께 합성. **좋은 답은 위키
  페이지로 되먹임**(채팅에 버리지 않음).
- **lint**: 모순·낡은 주장·orphan(들어오는 링크 0)·링크 누락·페이지 없는 핵심 개념 점검 →
  activity(또는 소속 sprint.md 로그 절)에 `lint` 기록.

## 8. 페이지 포맷 (요약)
- **index.md** (내용 축 spine): 카테고리별 `[[링크]] — 한 줄 요약`. 페이지 생성/의미변경 시 갱신.
- **activities/ = 시간순 단일 타임라인** (시간 축 spine; sprint #7 에서 `log.md` 폐지·흡수):
  1활동1파일 `wiki/activities/YYYY-MM-DD-HHMMSS-<slug>.md` — **파일명이 곧 타임스탬프**라 `ls -1` 정렬이
  시간축이다(별도 손-유지 로그 파일 없음). 5W1H+결과, 완료 시점 기록, 위키링크 연결.
  **사람 프롬프트=verbatim, LLM 응답=짧은 요약.**
  - **활동 경계 (어느 op 가 activity 파일을 받나)**:
    - **헤드라인(substantive) op → activity 파일**: 위키 내용을 산출/변경하거나 코드 제품을 빌드하는 작업
      (ingest·query·lint·refactor·**build**·bootstrap). sprint 당 보통 1개. (코드 op `build` 의 산출물은
      `services/<id>/` 코드지만 5W1H 기록 자체는 activity 파일 — §0.1.)
    - **프로세스(bookkeeping) op → activity 파일 없음, 소속 `sprint.md` 의 `## 로그` 절(checkpoint)에 기록**:
      sprint 생성·task·retro·skill 생성. sprint.md 자체가 sprint 폴더명 타임스탬프로 시간축에 위치.
  - **op 어휘집** = {bootstrap, ingest, query, lint, refactor, build, sprint, task, retro, skill}
    (헤드라인 = ingest/query/lint/refactor/build/bootstrap · 프로세스 = sprint/task/retro/skill). sprint.md 로그 절·retro 가 이 어휘로 op 태그. (`build` = sprint #8 신설, 코드 제품 산출.)
  - **전체 시간축 스캔**(굵은 눈금: 헤드라인+공통/프로젝트 sprint 경계) — 파일명 타임스탬프로 **전역 시간순** 정렬
    (단순 `| sort` 는 폴더 prefix 로 그룹핑돼 공통/프로젝트가 섞이므로 타임스탬프 추출 정렬을 쓴다, sprint #8):
    ```
    ls -1d wiki/activities/*.md wiki/sprints/*/ wiki/projects/*/sprints/*/ 2>/dev/null \
      | sed -E 's#.*/([0-9]{4}-[0-9]{2}-[0-9]{2}-[0-9]{6})[^/]*/?$#\1\t&#' | grep '^[0-9]' | sort | cut -f2-
    ```
    + 특정 `sprint.md` 의 `## 로그` 절 drill-in(잔 눈금). **별도 시간순 로그 파일을 손으로 유지하지 않는다**(이중 기록 금지, sprint #7).
- **sprint**: `sprint.md` + `tasks/T<N>-*.md`. sprint.md = 목표·맥락·checkpoint·task 인덱스·**로그(프로세스 op 시간축)**·결과.
- **skill**: `<...>/skills/<name>/SKILL.md`. 필수 절 = **언제 쓰나 · 입출력 · 절차 ·
  검증절(PASS/FAIL 판정법)**. 검증절 없으면 미완성.
- **project README**: 목표·범위·상태.

## 9. recall
`activities/` 파일명 시각순 훑기 + [[index]]/카탈로그 훑기 또는 grep. 빠른 시간축 스캔(최근 N, 전역 시간순) =
§8 의 타임스탬프-정렬 스캔에 ` | tail`(헤드라인+공통/프로젝트 sprint 경계) → 필요시 특정 `sprint.md` 의
`## 로그` 절 drill-in(intra-sprint 프로세스 op). 규모 커지면 검색 도구 연동.

## 10. invariant & 정직 (모든 루프 공통)
- 종료조건·예산 상한·**"무엇이든 기록(no-op·실패 포함)"**·재실행 안전(checkpoint).
- 진척을 날조하지 않는다. **"후보 없음·교훈 없음·변화 없음"도 유효한 결과로 그대로 기록.**
  추정은 추정으로 표기.

---

## 부트스트랩 상태 (이 레포)
- 셋업 1~3단계(위키 구조 · schema · 부트스트랩 activity)는 부트스트랩에서 완료.
- **4단계(첫 sprint)는 사용자 첫 목표 수령 후 시작.** 아직 프로젝트·sprint 없음.
- 일을 받으면 §6 대로 **sprint 부터** 만들고 시작한다.
