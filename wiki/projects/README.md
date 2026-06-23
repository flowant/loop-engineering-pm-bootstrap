# wiki/projects/ — 프로젝트별 격리 namespace

> 각 프로젝트는 `wiki/projects/<project-id>/` 아래 **격리된 namespace** 를 갖는다(MANUAL §2.3).
> `<project-id>` = kebab-case. 이 폴더는 그 namespace 들의 **토대**이며, 이 README 가 생성 템플릿이다.

## 새 프로젝트 합류 시 (템플릿)
```
wiki/projects/<project-id>/
├── README.md          # 목표 · 범위 · 소속 자산 인덱스 (제일 먼저 작성)
├── skills/            # 프로젝트 전용 skill  (필요해질 때 — lazy)
├── concepts/          # 프로젝트 전용 개념    (lazy)
├── sources/           # 프로젝트 전용 자료    (lazy)
└── sprints/           # 프로젝트 전용 sprint  (첫 sprint 개시 시)
```
1. `README.md` 부터 만든다(목표·범위·자산 인덱스).
2. 하위 폴더는 **lazy 생성**(§2.2) — 콘텐츠가 생길 때만.

## 격리 규칙 (MANUAL §2.3)
- **cross-project import 금지.** 한 프로젝트 폴더는 다른 프로젝트 폴더를 직접 참조하지 않는다.
- **cross-link 로 소속 명시**: 공통 = `[[skills/<name>]]`, 프로젝트 전용 = `[[projects/<proj>/skills/<name>]]`.
- **승격**: 같은 자산을 2개 이상 프로젝트가 쓰면 프로젝트 전용 → 공통(`wiki/skills`·`wiki/concepts`)으로 올린다(§2.2).

## 공통과의 경계
- 프로젝트 무관 자산 → `wiki/{skills,concepts,sources}` (공통).
- **활동 기록(activity)은 프로젝트별로 쪼개지 않는다** — `wiki/activities/` 단일 타임라인에 공통+모든 프로젝트가 한 흐름으로(§2.2).
- sprint 는 공통이면 `wiki/sprints/`, 프로젝트 전용이면 `wiki/projects/<proj>/sprints/`(§2.5).

_현재: 합류한 프로젝트 없음. 첫 프로젝트는 부트스트랩 이후 첫 sprint 에서 사용자와 함께 정의(§3.4)._
