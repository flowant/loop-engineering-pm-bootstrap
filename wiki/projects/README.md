# projects/ — 프로젝트별 격리 namespace

각 프로젝트는 `projects/<project-id>/` 아래 **격리된 namespace** 를 가진다
(`<project-id>` = kebab-case, 사용자 지정 또는 목표에서 파생).

## 프로젝트 폴더 구조
```
projects/<project-id>/
├── README.md            # 프로젝트 목표·범위·상태
├── skills/              # 프로젝트 전용 skill (lazy)
├── concepts/            # 프로젝트 전용 개념 (lazy)
├── sources/             # 프로젝트 전용 자료 (lazy)
└── sprints/             # 프로젝트 전용 sprint (lazy) — <시각-slug>/ 단위
```
하위 폴더는 lazy (필요해질 때 생성). 추가 폴더도 가능.

## 격리 규칙 (정본은 루트 `../../CLAUDE.md` §namespace)
- **cross-project import 금지** — 한 프로젝트 폴더는 다른 프로젝트 폴더를 직접 참조하지 않는다.
- cross-link 시 소속 명시: 공통 `[[skills/<name>]]`, 프로젝트 전용 `[[projects/<project>/skills/<name>]]`.
- 공통화: 같은 자산을 2개 이상 프로젝트가 쓰면 공통(`../skills`·`../concepts`)으로 승격.

## 현재
_프로젝트 없음._ 첫 프로젝트는 첫 sprint(매뉴얼 4단계, 사용자 첫 목표 수령 후)에서 생성된다.
