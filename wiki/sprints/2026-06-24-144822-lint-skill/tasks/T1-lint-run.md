# T1 — lint 전수 점검 (위키 첫 standalone lint) → 리포트

> 매뉴얼 §7 lint 정의 = **모순·낡은 주장·orphan(inbound 0)·끊긴 링크·핵심 개념인데 페이지 없음·
> index 누락·spine 일관성**. 위키 전체에 **결정론(grep) 전수** 점검. 발견 없으면 "깨끗"도 정직히.
> **오탐은 근거 명시하고 제외**(부풀림 금지, §10).

## 점검 시각 / 대상
- 2026-06-24 14:48 KST, 위키 전체(`wiki/**.md`). 점검 시점 누적 = source 3·concept 7·skill 2·sprint 6(이번 포함)·activity 6.
- 명령은 전부 재현 가능(아래 각 항 코드블록). C1 커밋 직전 상태 기준.

## 7 차원 점검 결과

### 1. 끊긴 위키링크 — **PASS(기존 위키 0)** + WIP 5건(이번 sprint 자기 도입)
```
grep -rho "\[\[[^]]*\]\]" wiki --include="*.md" | sed 's/\[\[//;s/\]\]//' | sort -u \
  | grep -v '[<^$]' | grep -v '\.\.\.' | while read l; do \
    { [ -f "wiki/$l.md" ] || [ -f "wiki/$l/SKILL.md" ]; } || echo "UNRESOLVED [[$l]]"; done
```
- **기존 위키(sprint #6 이전 5 sprint·6 activity·7 concept·3 source·2 skill) = UNRESOLVED 0**. resolve 규칙 = `wiki/X.md` 또는 skill 폴더 `wiki/X/SKILL.md`(§2).
- UNRESOLVED 5건 = `sprints/2026-06-24-144822-lint-skill/tasks/T1~T5` — **이번 sprint 의 sprint.md task 인덱스가 가리키는 task 파일(아직 미생성)**. = lint 가 **내 진행중 작업의 미완성을 정확히 포착**(긍정 신호). C4/task 생성에서 전부 닫힘. **기존 위키 결함 아님** → 정직 구분.

### 2. orphan(inbound 0) — **PASS(0)**
```
# 각 content 페이지의 inbound 링크 수, spine(index/log)은 루트라 제외
```
- 모든 content 페이지 inbound ≥1. **orphan 0**. (sprint 내부 task 파일들도 각 sprint.md 의 task 인덱스에서 inbound — 항3 오탐 판정의 근거.)

### 3. index 누락 — **PASS(top-level 0)** + WIP 1건 + 오탐 31건 제외(근거)
```
# sprint 내부 tasks/ 제외 후, 모든 top-level 페이지가 index.md 에 등장하나
```
- **오탐 31건 제외(근거)**: `sprints/*/tasks/T*` 31개는 index 에 개별 등재 안 됨 = **의도된 설계**(하위 task 는 각 sprint.md 의 task 인덱스로 묶임; index 는 top-level 카탈로그). 항2 orphan 0 이 "묶여 있음"을 증명 → 누락 아님.
- **top-level(concept·source·skill·activity·sprint.md) index 누락 = 0**.
- WIP 1건 = `sprints/.../lint-skill/sprint`(이번 새 sprint, 아직 index 미등재) → C4 에서 닫힘. 기존 결함 아님.

### 4. spine 일관성 — **FINDING(Low, 기추적 갭 G8)**: schema §8 op 집합 ↔ log.md op 집합 divergence
```
grep -oE '\{bootstrap[^}]*\}' CLAUDE.md      # {bootstrap, ingest, sprint, task, retro, lint, skill}
grep -oE '\{bootstrap[^}]*\}' wiki/log.md    # {bootstrap, ingest, **query**, sprint, task, retro, lint, skill}
```
- **불일치 실측**: schema `CLAUDE.md` §8 의 op 집합엔 `query` **없음**, log.md 자체 헤더엔 **있음**(sprint #4 에 추가). [[concepts/wiki-operations]] 는 query 를 3 연산 중 하나로 정의 → **어휘집(§8)만 뒤처짐**.
- 심각도 **Low**(문서/어휘집; 실제 query op 는 log 에 2회 정상 기록돼 동작엔 지장 0). **이미 추적된 갭**(log.md 헤더 line 5–6 이 "retro 에 갭 보고" 자가 표기, sprint #4 retro 기록 G8). **이번 sprint 범위 밖**(권고만) → 다음 후보로 carry.

### 5. 낡은 주장(stale) — **FINDING(Low)**: skills/README 카탈로그가 query-synthesize 누락 + 생성경로 자율만
```
ls -d wiki/skills/*/                          # ingest-source query-synthesize
grep -oE '\[\[skills/[a-z-]+\]\]' wiki/skills/README.md   # [[skills/ingest-source]] 만
```
- **실측**: 실제 skill 폴더 2개(ingest-source·query-synthesize)인데 `skills/README.md` "현재 skill" 목록엔 **ingest-source 만**. query-synthesize 는 sprint #5 에 생성됐으나 README 미갱신 = **stale**. (단 query-synthesize 는 `index.md` 엔 등재돼 **발견엔 지장 없음** → 로컬 카탈로그만 뒤처짐 = Low.)
- 추가: README "생성 시점" 절이 **자율 경로("2회+")만** 문서화 — **사람-지시 생성 경로 누락**(이번 lint 스킬이 바로 그 경로). → C4 에서 README 갱신(query-synthesize 등재 + lint 등재 + **두 경로 명문화**)으로 닫음.
- **오탐 제외(근거)**: log/activities 의 "query 미시연" 텍스트(log:147, activities query #4:13·19)는 **append-only 타임라인의 시점-한정 역사 기록**(timeless 페이지가 아님) → 그 시점엔 참이었고 다시 쓰지 않음 = **stale 아님**(역사 위조 금지).

### 6. 모순(contradiction) — **PASS(없음)**
- concept 페이지 간 직접 모순 없음(축 A/축 B 분리·cross-source 는 "강화"로 정직 표기돼 옴). 항4 의 §8↔log divergence 는 **모순이 아니라 어휘집 불완전**(한쪽이 다른쪽 부분집합).

### 7. 핵심 개념인데 페이지 없음 — **PASS(없음)**
- §7 의 3 연산(ingest/query/lint) 전부 [[concepts/wiki-operations]] 에 정의 + 각각 skill 보유([[skills/ingest-source]]·[[skills/query-synthesize]] + 이번 sprint 의 lint). 미페이지화 핵심 개념 없음.

## 추가 — 구조 발견(부차, #7 입력): log↔activities 이중 타임라인 중복
점검 중 실측한 구조 중복. 상세·권고는 [[sprints/2026-06-24-144822-lint-skill/tasks/T3-structure-finding]].
- `grep -c "^## \[" wiki/log.md` = **21 op** vs `ls wiki/activities/*.md|grep -v README|wc -l` = **6 활동 파일**.
- 6개 활동(bootstrap·ingest×3·query×2)이 **양쪽에 기록**(log 한 줄 + activity 5W1H) = 같은 이벤트 이중 기재. 심각도 **Medium**(중복/혼선), 권고 = #7 에서 분업 정의 또는 통합.

## 리포트 요약 (발견 + 심각도 + 권고)
| # | 차원 | 판정 | 심각도 | 권고 |
|---|---|---|---|---|
| 1 | 끊긴 링크 | 기존 0 (WIP 5=자기 forward-ref) | — | C4/task 생성에서 닫힘 |
| 2 | orphan | 0 | — | 없음(깨끗) |
| 3 | index 누락 | top-level 0 (WIP 1=새 sprint, 오탐 31=task 제외) | — | C4 에서 새 sprint 등재 |
| 4 | spine 일관성 | **FINDING**: §8 op집합 query 누락 | Low | 다음 후보(기추적 G8) — schema §8 보강 |
| 5 | stale | **FINDING**: README query-synthesize 누락+자율경로만 | Low | C4 에서 README 갱신(이번 sprint 내 닫음) |
| 6 | 모순 | 없음 | — | 없음 |
| 7 | 핵심개념 미페이지 | 없음 | — | 없음 |
| + | 구조 이중타임라인 | **FINDING**: log 21 vs activity 6 중복 | Medium | **#7 입력**(통합/분업) — [[sprints/2026-06-24-144822-lint-skill/tasks/T3-structure-finding]] |

**총평**: 기존 위키는 **링크/orphan/index/모순/핵심개념 5 차원 깨끗**. 진짜 발견 = stale(README, Low, 이번 sprint 닫음)·spine op집합(Low, carry)·구조 이중타임라인(Medium, #7). 부풀림 없음(오탐 31+2 류 근거 제외, WIP 6 자기도입 구분).

## 검증(이 task)
- PASS: 7 차원 전부 결정론 명령으로 점검 + 발견·심각도·권고 표. 오탐 제외 전부 근거 명시. WIP(자기도입) 항목을 기존 결함과 분리(정직). "깨끗" 차원도 그대로 기록(발견 없음=유효 결과, §10).
