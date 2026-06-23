# T1 — WebFetch + raw/ 비-verbatim 아카이브

부모: [[sprints/2026-06-23-222447-ingest-building-effective-agents/sprint]]

## 할 일
- `WebFetch` 로 Anthropic "Building Effective Agents" 가져오기(선검증에서 성공 확인).
- WebFetch 반환은 **모델 추출 요약**이라 verbatim 원본 아님 → `raw/building-effective-agents-anthropic.md`
  에 아카이브하되 **상단에 비-verbatim 경고 배너 + 원본 URL + fetch 일시**를 명시(§목표 단서,
  §10 정직).

## 검증 (PASS 조건)
- [ ] `raw/building-effective-agents-anthropic.md` 존재, 상단 배너에 "NON-VERBATIM / WebFetch
      모델추출 / 원본 URL / fetch date" 4요소.
- [ ] 본문에 8개 핵심(워크플로vs에이전트·언제쓰나·프레임워크·augmented LLM·5워크플로패턴·
      에이전트루프·ACI·3원칙) 포함.
