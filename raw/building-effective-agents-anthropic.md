> ⚠️ **NON-VERBATIM 아카이브** — 이 파일은 원본의 글자 그대로(verbatim)가 **아니다**.
> `WebFetch` 가 작은 모델로 페이지를 추출·요약한 결과를 옮긴 것이다(원문 HTML/문단 구조
> 손실). raw/ 계층은 원래 **불변·verbatim source of truth** 이지만, 이 소스는 verbatim
> 확보가 불가해 §목표 단서대로 "요약 + URL + 비-verbatim 명시" 로 아카이브한다.
> **인용·재현이 필요하면 아래 원본 URL 을 직접 확인할 것.** 큰따옴표(" ") 구간은 WebFetch 가
> 원문 인용으로 표시한 문장이나, 본 아카이브 경유라 verbatim 보장 대상이 아니다.
>
> - **제목**: Building Effective Agents
> - **발행**: Anthropic (engineering blog)
> - **원본 URL**: https://www.anthropic.com/engineering/building-effective-agents
> - **fetch**: 2026-06-23 KST, via WebFetch (모델 추출 요약)
> - **위키 진입점(요약 페이지)**: `wiki/sources/building-effective-agents-anthropic.md`

# Building Effective Agents — fetched summary (NON-VERBATIM)

## 1. Workflows vs. Agents
두 종류의 agentic 시스템 구분:
- **Workflows**: "Systems where LLMs and tools are orchestrated through predefined code paths."
- **Agents**: "Systems where LLMs dynamically direct their own processes and tool usage, maintaining control over how they accomplish tasks."

## 2. When (and When Not) to Use Agents
절제를 강조: "Start with simple prompts, optimize them with comprehensive evaluation, and add multi-step agentic systems only when simpler solutions fall short."
- agentic 시스템은 "often trade latency and cost for better task performance".
- 다수 애플리케이션에선 "optimizing single LLM calls with retrieval and in-context examples is usually enough".
- workflow = well-defined task 에 적합; agent = "when flexibility and model-driven decision-making are needed at scale".

## 3. Frameworks
프레임워크(Claude Agent SDK, Strands Agents SDK, Rivet, Vellum 등)는 존재하나 신중하라:
"Developers start by using LLM APIs directly: many patterns can be implemented in a few lines of code."
프레임워크는 "obscure the underlying prompts and responses, making them harder to debug" 할 수 있고
불필요한 복잡도를 더하기 쉽다. 쓰려면 "ensure you understand the underlying code."

## 4. The Augmented LLM (building block)
기초 컴포넌트 = LLM + augmentation:
"An LLM enhanced with augmentations such as retrieval, tools, and memory. Our current models can
actively use these capabilities—generating their own search queries, selecting appropriate tools,
and determining what information to retain."
구현: Model Context Protocol 로 "integrate with a growing ecosystem of third-party tools."

## 5. Workflow Patterns
- **Prompt Chaining**: "Decomposes a task into a sequence of steps, where each LLM call processes the
  output of the previous one." 고정 하위작업 + latency↔accuracy 트레이드오프에 적합.
- **Routing**: "Classifies an input and directs it to a specialized followup task." 구분되는 카테고리.
- **Parallelization**: "LLMs can sometimes work simultaneously on a task and have their outputs
  aggregated." 두 변형 — **Sectioning**(독립 하위작업 병렬) / **Voting**(같은 작업 여러 번 → 다양성).
- **Orchestrator-Workers**: "A central LLM dynamically breaks down tasks, delegates them to worker
  LLMs, and synthesizes their results." 맥락에 따라 하위작업이 예측 불가일 때.
- **Evaluator-Optimizer**: "One LLM call generates a response while another provides evaluation and
  feedback in a loop." 명확한 평가 기준 + 반복 개선이 측정가능한 가치를 줄 때.

## 6. Autonomous Agents and the Agent Loop
"Agents begin their work with either a command from, or interactive discussion with, the human user.
Once the task is clear, agents plan and operate independently, potentially returning to the human for
further information or judgement."
핵심 요구: "During execution, it's crucial for the agents to gain 'ground truth' from the environment
at each step (such as tool call results or code execution) to assess its progress."
"Agents can then pause for human feedback at checkpoints or when encountering blockers."

## 7. Tools and Agent-Computer Interface (ACI)
"Tool definitions and specifications should be given just as much prompt engineering attention as your
overall prompts."
포맷 권고: "Give the model enough tokens to 'think' before it writes itself into a corner" /
"Keep the format close to what the model has seen naturally occurring in text" /
"Make sure there's no formatting overhead".
"Invest just as much effort in creating good agent-computer interfaces (ACI)" — example usage, edge
cases, input format requirements, clear boundaries from other tools 포함.
테스트: "Run many example inputs in our workbench to see what mistakes the model makes, and iterate."
방어적 설계: "Poka-yoke your tools. Change the arguments so that it is harder to make mistakes."

## 8. Three Core Principles
1. **Simplicity**: "Maintain simplicity in your agent's design".
2. **Transparency**: "Prioritize transparency by explicitly showing the agent's planning steps".
3. **Documentation (ACI)**: "Carefully craft your agent-computer interface (ACI) through thorough
   tool documentation and testing".
