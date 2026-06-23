# Loop Engineering 실험 — 에이전트 주도 프로젝트 관리 방법론

> 이것은 **에이전트 주도 프로젝트 관리 방법론**(agent-driven project management methodology, 코드네임 Loop Engineering)이다. 핵심 = 일을 단발 작업이 아니라 **반복 루프(= sprint)**로 돌리고, 매 루프가 이전 루프의 경험으로 숙련도를 높인다. LLM 위키 위에서 돈다.
>
> 이 매뉴얼은 **LLM 위키 자체를 다시 설명하지 않는다.** 먼저 LLM 위키를 만들고(1단계, 링크), 그 위에 **운영 루프 + 폴더 규칙(델타)만** 더한다. 위키 정본은 링크 문서이며 그 내용을 복제하지 않는다. 특정 LLM CLI 툴(Claude Code·Codex 등)에 종속되지 않는다.

## 1. 먼저 — LLM 위키 구조를 만든다 (시작점)

→ https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f

링크 문서의 패턴(raw/wiki/schema 3계층 정신)에 맞춰 이 프로젝트에 맞게 **구체화**한다 — gist 는 의도적으로 추상적이라 정확한 폴더명·파일 포맷·위키링크 문법은 네가 합리적으로 정한다. **구체화한 구체 규약은 지침 파일(schema, `CLAUDE.md`/`AGENTS.md`)에 적는다** — 이는 매뉴얼·gist 본문을 그대로 옮기는 '복제'와 구분되는 정당한 자리다(복제 금지 = 본문 옮기기 금지, 구체화 = schema 에 규약화 OK). 토대 소스(이 gist 포함)는 `raw/` 에 아카이브한다 — verbatim 확보가 안 되면 요약 + 정본 URL 을 두고 '비-verbatim'임을 명시한다.

## 2. 그 위에 이 매뉴얼이 더하는 것 (델타)

### 2.1 폴더 구조 — 공통 + 프로젝트별 namespace

`wiki/` 가 LLM 소유 위키 트리이고, 활동·스프린트·skill·concept·프로젝트가 **전부 그 안에** 산다(원본 소스만 repo 루트 `raw/` 에 불변으로). 활동·스프린트 진행 기록은 전부 위키 안에 저장된다 — 위키가 곧 워크스페이스의 기억이다.

```
<repo-root>/
├── CLAUDE.md 또는 AGENTS.md      # 쓰는 LLM CLI 툴의 지침 파일(schema) — §2.2~§2.5 규약 기재
├── MANUAL.ko.md                  # 이 방법론
├── raw/                          # 외부 원본 소스 (불변 — 읽되 고치지 않음)
└── wiki/                         # LLM 위키 트리 (LLM 소유)
    ├── index.md · log.md         # 위키 spine (링크 문서 규약)
    ├── (공통 지식 페이지)
    ├── skills/                   # 공통 skill (프로젝트 무관)
    ├── concepts/                 # 공통 concept
    ├── sources/                  # 외부 자료 정리
    ├── activities/               # 활동 기록 — 공통+프로젝트 단일 타임라인
    ├── sprints/                  # 공통 sprint
    └── projects/<project-id>/    # 프로젝트별 독립 namespace
        ├── README.md
        └── skills/ · concepts/ · sources/ · sprints/
```

### 2.2 공통 폴더 규칙

- `wiki/{skills,concepts,sources}` = **프로젝트 무관 공통 자산** (모든 프로젝트가 호출).
- `wiki/activities/` = **단일 활동 타임라인** (공통 + 모든 프로젝트 활동이 한 흐름).
- **세부·카테고리 폴더는 필요해질 때 만든다**(미리 만들지 않음). 부트스트랩에서 만드는 **필수 폴더는 §3** 참조.
- **기본 = 프로젝트 전용**. 같은 자산을 **2개 이상 프로젝트가 쓰면 공통(`wiki/skills`·`wiki/concepts`)으로 승격**.

### 2.3 프로젝트별(namespace) 폴더 규칙

- `wiki/projects/<project-id>/` = 각 프로젝트의 **격리된 namespace** (`<project-id>` = kebab-case, 사용자 지정 또는 목표에서 파생).
- 구조 = `{skills, concepts, sources, sprints}/` + `README.md` (프로젝트별 추가 폴더 가능).
- **프로젝트 간 격리** — cross-project import 금지. 한 프로젝트 폴더는 다른 프로젝트 폴더를 직접 참조하지 않는다.
- cross-link: 공통은 `[[skills/<name>]]`, 프로젝트 전용은 `[[projects/<project>/skills/<name>]]` 로 소속을 명시한다.

### 2.4 skill 발견 (CLI 툴 연결)

- `wiki/skills/` 를 **쓰는 LLM CLI 툴이 스킬을 찾는 위치에 심볼릭 링크(symbolic link)로 연결**한다 (예: Claude Code `.claude/skills → wiki/skills`; Codex 등은 그 툴의 skill 탐색 위치).
- 프로젝트 전용 skill 은 `wiki/projects/<project>/skills/<name>` 에 실제 파일을 두고, `wiki/skills/<name> → ../projects/<project>/skills/<name>` **역 심볼릭 링크**로 공통 위치에 노출해 툴이 바로 invoke 하게 한다.
- 공통 skill(실파일)과 프로젝트 skill(역 링크)이 `wiki/skills/` 에서 이름이 겹치면, 프로젝트 것은 `<project>-<name>` 으로 구분한다.

### 2.5 운영 루프 = sprint

**한 루프 = 한 sprint.** 일을 시작할 때 **제일 먼저 sprint 를 만들고**(공통이면 `wiki/sprints/<시각-slug>/`, 프로젝트 전용이면 `wiki/projects/<project>/sprints/<시각-slug>/`), 그 안에서 아래 단계를 돈다. 계획은 sprint 밖이 아니라 **sprint 안에서 사용자와 함께** 세운다.

- **계획**: sprint 안에서 목표를 사용자와 함께 세우고 **recall**(이전 sprint·activity 경험 참고) 한 뒤, **작업을 단일 컨텍스트(1M 토큰)를 넘지 않는 task 로 쪼갠다.** 분량이 크면 — 단일 하위 에이전트도 1M 에 다시 걸릴 수 있으므로 — **에이전트 팀(병렬 fanout)이나 워크플로**로 분담하고, 본체는 경로·짧은 상태만 회수한다.
- **실행**: task 를 처리한다. `sprint.md`(목표·맥락·checkpoint·task 인덱스·로그·결과) + `tasks/T<N>-*.md`. 끊겨도 **checkpoint 로 재개**. scope-driven(기간 아님 — 목표 달성 시 종료).
- **기록(activity)**: `wiki/activities/YYYY-MM-DD-HHMMSS-<slug>.md`, 1활동 1파일, 5W1H, 완료 시점 기록, 위키링크로 직전·관련 페이지 연결. (위키 자체의 `log.md`/카탈로그와 별개로 `activities/` 는 루프의 5W1H 상세 기록층이다.) 대화 기록 시 **사람의 프롬프트는 전부 그대로(verbatim), LLM 응답은 짧게 요약** — 누적된 사람 프롬프트가 사람의 취향(taste) 신호다. **recall** = `activities/` 시각순 파일명 + 위키 `index`/카탈로그 훑기 또는 grep; 규모가 커지면 검색 도구 연동.
- **회고(retro)**: sprint 종료 시 **스프린트를 종합적으로 검증·평가**(목표 달성·산출물 점검·무엇이 됐고 안 됐나) → activity 를 훑어 교훈을 위키 지식 페이지로 합성.
- **진화(skill)**: 회고에서 **같은 성격의 작업을 2회 이상 스킬 없이 했으면** skill 로 만들거나 고친다. skill = `wiki/skills/<이름>/SKILL.md`(또는 프로젝트 전용이면 `wiki/projects/<project>/skills/`), 필수 = 언제 쓰나·입출력·절차·**검증절**(PASS/FAIL 판정법; 없으면 미완성). §2.4 대로 CLI 툴에 노출.

**루프가 도는 이유** — 다음 sprint 의 recall 이 이전 sprint 의 activity·회고·skill 을 끌어와 **매 루프마다 업무 숙련도가 개선**된다. 이 compounding 이 Loop Engineering 의 목적이다.

모든 루프에 공통:
- **invariant**: 종료조건·예산 상한·"무엇이든 기록(no-op·실패 포함)"·재실행 안전(checkpoint).
- **정직**: 진척을 날조하지 않는다. "후보 없음·교훈 없음·변화 없음"도 유효한 결과로 그대로 기록. 추정은 추정으로 표기.

## 3. 부트스트랩 순서 (지금 할 일)

> **부트스트랩 = 1회성 pre-loop.** **셋업(1~3)은 에이전트 단독**으로 끝내고, **첫 루프 개시(4)는 사용자 목표가 필요**하다 — 3단계까지 마친 뒤 멈춰 사용자에게 첫 목표를 묻는다.

1. **1단계 링크로 LLM 위키 구조를 먼저 만든다.** 부트스트랩에서 만드는 **필수 폴더 = wiki spine(`index`·`log`) · `activities/` · `skills/`(심볼릭 대상) · `projects/`(namespace 토대) · `raw/`**. `concepts/`·`sprints/` 등 나머지는 lazy(필요해질 때 생성).
2. 쓰는 LLM CLI 툴의 지침 파일(schema)에 §2.2~§2.5 규약을 적어 넣고, `wiki/skills/` 를 그 툴의 skill 탐색 위치에 심볼릭 링크로 연결한다.
3. `wiki/activities/` 에 부트스트랩 완료를 5W1H 로 기록한다 → **여기서 셋업 종료. 사용자에게 첫 목표를 묻는다.**
4. **(사용자 목표 수령 후)** 첫 sprint 를 만들고, 그 안에서 사용자와 계획부터 수립한다(1M task 분할; 분량 크면 에이전트 팀·워크플로). 이후 매 sprint(=루프)가 이전 루프 경험을 참고해 숙련도를 높인다.

> 위키 정본(1단계 링크) 위에 **운영 루프 + 폴더 규칙 델타만** 더한다 — 위키 내용 중복 없음, 특정 LLM 비종속. 한 루프 = 한 sprint, 루프가 거듭될수록 숙련도가 누적된다.
