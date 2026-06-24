# T5 — lint 스킬 dogfood (새 구조 첫 점검) + activity 5W1H

[[skills/lint]] 2번째 사용(#6 생성 후 첫 dogfood). 그 검증절·빠른 lint 한 줄을 **실제 실행**해 이 리팩터 점검.

## dogfood 결과 — lint §7 7 차원 (결정론 grep, 새 구조)
| 차원 | 판정 | 근거(재현 명령) |
|---|---|---|
| 1 끊긴 링크 | **0** ✓ | 빠른 lint 한 줄 → UNRESOLVED 0 (특히 ⟦log⟧ dangling 0; 옛 ⟦log⟧ 90 전부 처리) |
| 2 orphan | **0** ✓ | content 페이지 inbound ≥1 전수(자기참조 제외) |
| 3 index 누락 | 1(WIP) | sprint #7 자신만 미등록 = **자기 도입**, C5(retro)에서 등록 — 기존 결함 아님 |
| 4 spine 일관성 | OK ✓ | schema §8 op 어휘집 {…query·refactor…} ↔ sprint.md 로그 절 일치 · index↔fs 양방향 · activities 파일명 타임스탬프 정렬 일관 |
| 5 stale | **진짜 발견 1 → 정정** | `sources/llm-wiki-karpathy.md` "이 레포 매핑" 표가 `wiki/log.md` 가리킴(삭제됨) → **그 자리 정정**(activities 로 + gist 요약에 divergence 주석) |
| 6 모순 | **0** ✓ | log.md 를 *현행 이 레포 spine* 으로 주장하는 LIVE 텍스트 0(잔존 멘션 = gist 원안 요약·역사 기록·schema 폐지설명 = 전부 정당) |
| 7 핵심개념 미페이지 | 0 ✓ | ingest/query/lint = skill 3 보유. `refactor` = 1회차 op(§8·wiki-operations 정의, 전용 skill 미생성 = §6-5 미충족, 정직) |

## 리팩터 특화 검증 (무-깨짐·무손실)
- **log.md 부재** ✓ · **dangling ⟦log⟧ = 0** ✓ (삭제 직후 실측)
- **무손실(추적성)** ✓: 옛 26 op → **7 헤드라인 activity + 6 완료 sprint 폴더 + 3 SKILL.md** 로 전부 추적 가능(T1 매핑표).
  intra-sprint 프로세스 op 은 sprint.md `## 로그` drill-in 으로 복원.
- **빠른 시간순 스캔 대체 작동** ✓: `ls -1d wiki/activities/*.md wiki/sprints/*/ | sort` = 13 anchor 시간순.

## dogfood 메타 (스킬 자기-갭 표면화 = "만든 즉시 검증의 값")
lint SKILL 을 C2 에서 마이그레이션하다 **검증절 #8 이 `grep "^## \[" wiki/log.md` 에 하드코딩**됨을 발견 —
스킬이 제 검증을 log.md 에 **결합**하고 있어 log.md 없는 위키를 점검 불가했음. C2 에서 "시간축 기록(activity·sprint.md)
점검"으로 교체. (#6 의 placeholder 필터 갭과 같은 류 — dogfood 가 스킬 자신의 결함을 드러냄.) C4 dogfood 는 교정본 실행.

## 오탐 제외(정직, §10)
- stale grep 7 매치 중 6 = 오탐: gist 원안 요약(divergence 주석 추가)·역사 활동기록(bootstrap·ingest 가 "그때 log.md 만듦"=참)·
  schema 폐지설명·#6/#7 sprint 의 log.md 논의. **근거 = 전부 "현행 spine 주장"이 아님**. 1 = 진짜(위 차원 5).
- index 누락 1 = WIP 자기 도입(부풀리지 않음, C5 닫음).

## activity
→ [[activities/2026-06-24-153746-remove-log-absorb-timeline]] (5W1H, 사람 프롬프트 verbatim, 새 구조 첫 dogfood).
