# CLAUDE.md — 이 워크스페이스의 운영 계약 (schema 계층)

> 이 파일은 gist 의 **3계층 중 schema** 다(구조·명명·워크플로 정의). LLM CLI 툴이 이 repo 에
> 진입할 때 **가장 먼저 읽는 규칙서**. 방법론 정본은 `MANUAL.ko.md`, 위키 개념 정본은
> Karpathy gist(=[[sources/karpathy-llm-wiki]]) 다 — **여기서 그 둘을 복제하지 않고**,
> 이 repo 에 맞는 **구체 규칙 + §2 운영 델타**만 정본화한다. 충돌 시 우선순위: `MANUAL.ko.md` > 이 파일.

## 0. 이곳은 무엇인가
**Loop Engineering** 워크스페이스. 일을 단발 작업이 아니라 **반복 루프(=sprint)** 로 돌리고, 매 루프가
이전 루프의 경험(activity·회고·skill)을 recall 해 숙련도를 누적한다. 그 기억은 LLM 위키(`wiki/`)에 산다.

## 1. 3계층 (gist 패턴 → 이 repo)
| 계층 | 정의 | 위치 | 규칙 |
|---|---|---|---|
| raw | 외부 불변 원본 | `raw/` | 읽되 **고치지 않음**. |
| wiki | LLM 생성·유지 그래프 | `wiki/` | 워크스페이스의 기억. 자유롭게 진화. |
| schema | 구조·워크플로 정의 | `CLAUDE.md`(이 파일) | 규칙 변경 시 여기 갱신. |

## 2. 폴더 구조 (MANUAL §2.1)
```
<root>/
├── CLAUDE.md          # 이 파일 (schema)
├── MANUAL.ko.md       # 방법론 정본 (main 브랜치 단독)
├── raw/               # 외부 불변 원본
└── wiki/              # LLM 위키 (LLM 소유)
    ├── index.md · log.md      # spine
    ├── sources/               # 외부 자료 정리
    ├── activities/            # 활동 단일 타임라인 (공통+프로젝트)
    ├── concepts/  (lazy)      # 공통 개념
    ├── skills/                # 공통 skill (= 툴 skill 탐색 위치에 심볼릭 링크)
    ├── sprints/   (lazy)      # 공통 sprint
    └── projects/<project-id>/ # 프로젝트별 격리 namespace
        ├── README.md
        └── skills/ concepts/ sources/ sprints/   (필요해질 때)
```
**lazy 생성(§2.2)**: 비어 있을 카테고리 폴더는 **미리 만들지 않는다**. (`skills/` 는 심볼릭 링크
대상이라 부트스트랩에 존재. `concepts/`·`sprints/` 등은 첫 콘텐츠가 생길 때 만든다.)

## 3. 위키 규약 (gist 추상 → 구체화; §1 위임)
- **위키링크**: `[[경로]]` = `wiki/` 루트 기준 슬래시 경로, `.md` 생략.
  - 공통: `[[skills/<name>]]` `[[concepts/<name>]]` `[[sources/<name>]]`
  - 프로젝트: `[[projects/<proj>/skills/<name>]]` 처럼 **소속을 경로로 명시**(§2.3).
  - `raw/` 는 위키 그래프 밖 → 본문에 평문 경로(`../raw/<file>`)로 가리킨다(위키링크 아님).
- **[[index]]**: 카테고리 헤더 + `- [[경로]] — 한 줄 요약`. 페이지 생성/ingest 마다 갱신.
- **[[log]]**: append-only. `## [YYYY-MM-DD HH:MM] <op> | <대상>` + 1~3줄. 최신을 **아래에** append.
  `<op>` ∈ {bootstrap, ingest, query, lint, activity, sprint, retro, skill}.
- **연산**: **ingest**(소스→요약 페이지+index+관련 페이지+log) · **query**(검색→인용 합성→좋은 답은 새 페이지로 환원) · **lint**(모순·낡음·고아·깨진 링크·빈틈 점검).

## 4. 공통 vs namespace (MANUAL §2.2 / §2.3)
- `wiki/{skills,concepts,sources}` = **프로젝트 무관 공통 자산**. `wiki/activities/` = **단일 활동 타임라인**.
- **기본 = 프로젝트 전용.** 같은 자산을 **2개 이상 프로젝트가 쓰면 공통으로 승격**.
- `wiki/projects/<project-id>/`(kebab-case) = **격리 namespace**. 구조 = `{skills,concepts,sources,sprints}/` + `README.md`.
- **프로젝트 간 격리**: cross-project import 금지. 한 프로젝트 폴더는 다른 프로젝트 폴더를 직접 참조하지 않는다.
- 새 프로젝트 합류 시: `wiki/projects/<id>/README.md` 부터 만들고(목표·범위·소속 자산 인덱스), 필요한 하위 폴더를 lazy 생성.

## 5. skill 발견 (MANUAL §2.4)
- **공통 skill 노출**: `.claude/skills → wiki/skills` 심볼릭 링크(이 repo 에 설정됨). 그래서 Claude Code 가
  `wiki/skills/<name>/SKILL.md` 를 바로 invoke 한다. (다른 CLI 툴이면 그 툴의 skill 탐색 위치에 동일하게 링크.)
- **프로젝트 전용 skill**: 실제 파일은 `wiki/projects/<proj>/skills/<name>/SKILL.md` 에 두고,
  `wiki/skills/<name> → ../projects/<proj>/skills/<name>` **역 심볼릭 링크**로 공통 위치에 노출한다.
- **SKILL.md 필수 절**: 언제 쓰나 · 입력/출력 · 절차 · **검증절(PASS/FAIL 판정법)**. 검증절 없으면 미완성.

## 6. 운영 루프 = sprint (MANUAL §2.5) — 부트스트랩 *이후* 실제 작업부터 적용
**한 루프 = 한 sprint. 일을 시작할 때 제일 먼저 sprint 를 만든다.**
- 위치: 공통이면 `wiki/sprints/<시각-slug>/`, 프로젝트 전용이면 `wiki/projects/<proj>/sprints/<시각-slug>/`.
- **계획**: sprint *안에서* 사용자와 목표 수립 → **recall**(이전 sprint·activity) → 작업을 **단일 컨텍스트(1M 토큰)
  넘지 않는 task 로 분할**. 분량 크면 단일 하위 에이전트도 1M 에 걸리므로 **에이전트 팀(병렬 fanout)·워크플로**로
  분담하고 본체는 경로·짧은 상태만 회수.
- **실행**: `sprint.md`(목표·맥락·checkpoint·task 인덱스·로그·결과) + `tasks/T<N>-*.md`. 끊겨도 **checkpoint 로 재개**.
  scope-driven(기간 아님 — 목표 달성 시 종료).
- **기록(activity)**: `wiki/activities/YYYY-MM-DD-HHMMSS-<slug>.md`, 1활동 1파일, 5W1H, 완료 시점 기록,
  위키링크로 직전·관련 페이지 연결. **사람 프롬프트는 verbatim(전부 그대로), LLM 응답은 짧게 요약**
  (누적된 사람 프롬프트가 taste 신호). recall = `activities/` 파일명 시각순 + index/카탈로그 훑기/grep.
- **회고(retro)**: sprint 종료 시 종합 검증·평가(목표 달성·산출물·됐고/안 됐고) → activity 훑어 교훈을 위키 지식 페이지로 합성.
- **진화(skill)**: 같은 성격 작업을 **스킬 없이 2회 이상** 했으면 skill 생성/수정(§5 형식). §2.4 대로 툴에 노출.
- **루프가 도는 이유**: 다음 sprint recall 이 이전 activity·회고·skill 을 끌어와 **매 루프 숙련도 누적**(compounding).

## 7. 모든 루프 공통 (MANUAL §2.5 하단)
- **invariant**: 종료조건 · 예산 상한 · **무엇이든 기록(no-op·실패 포함)** · 재실행 안전(checkpoint).
- **정직**: 진척 날조 금지. "후보 없음·교훈 없음·변화 없음"도 유효한 결과로 기록. 추정은 추정으로 표기.

## 8. 부트스트랩 경계 (MANUAL §3)
부트스트랩(이 셋업)은 **1회성 pre-loop** — sprint 없이 진행하고 `activities/` 에 activity 로만 기록.
"sprint 먼저"는 부트스트랩 *이후* 첫 실제 작업부터. 첫 sprint 는 **사용자와 목표를 함께 세우며** 개시한다(§3.4).
