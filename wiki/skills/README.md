# skills/ — 공통 skill (프로젝트 무관)

이 폴더는 **모든 프로젝트가 호출하는 공통 skill** 의 위치이자, 쓰는 LLM CLI 툴이
skill 을 탐색하는 위치로 **심볼릭 링크 연결되는 대상**이다 (이 레포: `.claude/skills → wiki/skills`).

## 규약 (정본은 루트 `../../CLAUDE.md` §skill)
- 한 skill = `skills/<이름>/SKILL.md`.
- 필수 절: **언제 쓰나 · 입출력 · 절차 · 검증절(PASS/FAIL 판정법)**. 검증절 없으면 미완성.
- **기본은 프로젝트 전용** (`projects/<project>/skills/`). 같은 skill 을 **2개 이상
  프로젝트가 쓰면** 이 공통 폴더로 승격한다.
- 프로젝트 전용 skill 을 툴이 바로 invoke 하게 하려면, 실제 파일은
  `projects/<project>/skills/<name>` 에 두고 `skills/<name> → ../projects/<project>/skills/<name>`
  **역 심볼릭 링크**로 여기 노출한다.
- 이름 충돌(공통 실파일 vs 프로젝트 역링크) 시 프로젝트 것은 `<project>-<name>` 으로 구분.

## 생성 시점 — 두 경로
skill 은 미리 만들지 않는다. **두 경로**로 태어난다(정본 `../../CLAUDE.md` §6):
- **(1) 자율** — **회고(retro)에서 같은 성격 작업을 2회 이상 skill 없이 했을 때** 에이전트가 스스로 생성/수정.
  (정본 `MANUAL.ko.md` §2.5 가 문서화하는 경로. 시연: ingest-source #2·query-synthesize #5.)
- **(2) 사람-지시** — 사람이 "이 기능을 skill 로 만들어"라고 **명시 지시**하면 2회+ 트리거를 기다리지 않고 생성.
  (시연: lint #6. **매뉴얼 갭**: 정본은 자율만 문서화 — 사람-지시 경로는 이 레포 schema 에만 명문화.)

## 현재 skill
- [[skills/ingest-source]] — 소스 1건 ingest(raw→source→concept→cross-source→index/log).
  ingest 를 손으로 2회(sprint #1·#2) 한 뒤 §6-5 트리거 충족으로 sprint #2 회고에서 생성(경로 1 자율).
  **v2 (sprint #3 dogfood fix)**: 첫 실전 사용에서 검증절 8/8 PASS, 단 2곳 보강 —
  touch 수 측정 절차화 + cross-update "주제 무관 정직 skip" 명문화(검증절 9행).
- [[skills/query-synthesize]] — 위키에 질문→쌓인 페이지만으로 인용 합성→**답을 새 페이지로 되먹임**(외부 사실 0).
  query 를 손으로 2회(sprint #4·#5) 한 뒤 §6-5 트리거 충족으로 sprint #5 회고에서 생성(경로 1 자율).
  ingest-source 의 query 짝(ingest=위키 넓힘 / query=위키 깊게). 검증절 9행.
- [[skills/lint]] — 위키 전체를 §7 7 차원(끊긴링크·orphan·index누락·spine일관성·stale·모순·핵심개념)으로
  결정론 전수 점검 → 발견을 심각도·권고와 리포트. **sprint #6 에서 사람-지시(경로 2)로 생성** — lint 첫
  standalone 시연 절차를 정형화. 검사·정정만(새 페이지 생성 X). 검증절 8행. 3 연산(넓힘/깊게/검사) 삼각 완성.
