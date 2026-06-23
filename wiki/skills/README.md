# wiki/skills/ — 공통 skill (프로젝트 무관)

> **프로젝트와 무관하게 모든 프로젝트가 호출하는 skill** 이 사는 곳(MANUAL §2.2).
> 이 폴더는 LLM CLI 툴의 skill 탐색 위치에 **심볼릭 링크로 노출**된다 — 이 repo 에서는
> `.claude/skills → wiki/skills` (CLAUDE.md §5). 그래서 툴이 `wiki/skills/<name>/SKILL.md` 를 바로 invoke 한다.

## 구조
- 공통 skill: `wiki/skills/<name>/SKILL.md` (실제 파일).
- 프로젝트 전용 skill: 실제 파일은 `wiki/projects/<proj>/skills/<name>/` 에 두고,
  여기 `wiki/skills/<name> → ../projects/<proj>/skills/<name>` **역 심볼릭 링크**로 노출(MANUAL §2.4).

## SKILL.md 필수 절 (MANUAL §2.5)
1. **언제 쓰나** (트리거 조건)
2. **입력 / 출력**
3. **절차** (단계)
4. **검증절** — PASS/FAIL 판정법. **없으면 미완성.**

## 언제 생기나
미리 만들지 않는다. **회고(retro)에서 같은 성격의 작업을 스킬 없이 2회 이상** 했음을 발견하면
그때 skill 로 만들거나 고친다(MANUAL §2.5 진화). 같은 자산을 2개 이상 프로젝트가 쓰면
프로젝트 전용 → 공통으로 승격(§2.2).

_현재: 공통 skill 없음(부트스트랩은 pre-loop 라 회고가 아직 없음)._
