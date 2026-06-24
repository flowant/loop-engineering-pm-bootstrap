# T1 — spec-first 갱신 (ext-apps MCP App)

**checkpoint**: C1. **op**: task(프로세스).

**목표**: Run 전 `wiki/projects/m1-mcp-app-dashboard/spec.md` 를 sprint #10(ext-apps MCP App)로 갱신.

**할 일**:
- 무엇을 빌드하나: status_dashboard·status_list 를 **App 도구**(`_meta.ui.resourceUri`) + registerAppResource(UI HTML).
- 컴포넌트표: ext-apps dep · server.js 변경 · render.js(itemLinks 옵션·renderList) · UI 리소스 uri 2개.
- 빌드 게이트: App 도구 핸들러 + 리소스 read 둘 다 existsSync 게이트.
- 검증 게이트(smoke) §5 에 **C 부**(ext-apps) 추가: tools/list `_meta.ui.resourceUri` · resources/list uri · resources/read HTML(통계·`<svg`).
- verify_command 갱신: 도구 카운트 = `registerAppTool(`+`server.registerTool(` = 3 · `_meta.ui` grep · resourceUri grep.

**완료조건**: spec.md 가 ext-apps App 계약을 SSoT 로 기술(빌드가 이걸 만족해야).
