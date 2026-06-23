# LLM-maintained wiki (핵심 개념)

> 공통 concept · 출처 [[sources/llm-wiki-karpathy]] · 카탈로그 [[index]]
> 이 소스에서 합성된 **hub 개념**. 아키텍처는 [[concepts/wiki-three-layers]], 연산은
> [[concepts/wiki-operations]] 로 분리.

## 정의
LLM 이 **점진적으로 쌓고 유지하는, 영속·누적(compounding) 지식 아티팩트**. 상호 링크된
markdown 파일 모음이 사람과 raw 소스 사이에 앉아, 소스가 추가될 때마다 LLM 이 읽고 추출해
**기존 위키에 통합**한다(엔티티/요약 갱신, 모순 표시, synthesis 강화). 지식은 한 번
컴파일되고 *계속 최신으로 유지*된다. (raw L19–25)

## RAG 와의 핵심 차이
- **RAG**: 쿼리 시 raw 청크 검색→답 생성. 매 질문마다 **지식을 처음부터 재발견**, 누적 없음.
  5개 문서를 종합해야 하는 미묘한 질문도 매번 파편을 다시 찾아 잇는다. (raw L21)
- **LLM 위키**: 교차참조가 **이미** 있고, 모순은 **이미** 표시됐고, synthesis 는 읽은 모든 것을
  **이미** 반영. 소스를 더할수록·질문할수록 **더 풍부해지는 영속 아티팩트**. (raw L23–25)

## 분업 (사람 ↔ LLM)
- **사람**: 소싱·탐색·**좋은 질문** — 무엇을 읽고 무엇이 중요한지 판단(taste). (raw L27, L80)
- **LLM**: 요약·교차참조·파일링·부기 등 **grunt work 전부**. (raw L27)
- 은유: *Obsidian = IDE, LLM = 프로그래머, 위키 = 코드베이스.* (raw L27)

## 왜 되나 (유지비≈0)
지식베이스의 병목은 읽기·사고가 아니라 **부기**(교차참조 갱신·요약 최신화·모순 기록·일관성).
사람은 유지비가 가치보다 빨리 커져 위키를 버린다. LLM 은 지치지 않고 한 패스에 15파일을
갱신 → **유지비가 0 에 수렴**해 위키가 계속 유지된다. (raw L78)

## 계보 — Memex
Vannevar Bush 의 **Memex**(1945): 사적·큐레이션·문서 간 연상 trail 을 가진 개인 지식 저장소.
웹이 된 것보다 이 패턴에 가까웠고, 미해결로 남았던 **'누가 유지하나'를 LLM 이 푼다.** (raw L82)

## 적용 맥락 (raw L29–35)
개인(자기개선)·연구(주제 심화)·독서(팬위키식 동반)·비즈니스/팀(Slack·회의록 fed)·경쟁분석·
실사·여행·강의노트 — **시간에 걸쳐 지식을 누적하고 흩어지지 않게 정리하려는 모든 것.**

## 이 레포에서
이 개념이 Loop Engineering 의 토대다 — `wiki/` 가 곧 워크스페이스의 누적 기억이고, 매 sprint
의 recall 이 이전 activity·회고·skill 을 끌어와 숙련도를 누적(compounding)시킨다. Loop
Engineering 은 이 위에 **운영 루프(sprint) + 폴더 델타**만 더한 것(정본 `MANUAL.ko.md`).

## 교차출처 강화 — [[concepts/effective-agents]] (sprint #2, **강화**, 모순 없음)
2번째 소스 [[sources/building-effective-agents-anthropic]]가 이 개념을 **독립적으로 확증**:
- **augmented LLM 의 memory**: Anthropic 은 에이전트 빌딩블록을 *LLM + retrieval·tools·**memory***
  로 정의하고 "모델이 무엇을 기억할지 결정"한다고 본다. 영속·compounding 위키는 바로 그 memory 를
  **외부화·영속화**한 것 — 이 hub 개념이 곧 그 memory 축의 구현태다.
- **사람 ↔ LLM 분업**: 위 "분업" 절(사람=소싱·질문·taste, LLM=부기 grunt work)을 이 소스가
  다른 어휘로 재확인 — *사람이 명령/판단(judgement)을 주고, 작업이 분명해지면 에이전트가 독립
  수행*(raw §6). 두 소스가 같은 분업선을 독립적으로 그음 → 강화.

## 관련
[[concepts/wiki-three-layers]] · [[concepts/wiki-operations]] · [[concepts/effective-agents]] ·
[[sources/llm-wiki-karpathy]] · [[sources/building-effective-agents-anthropic]]
