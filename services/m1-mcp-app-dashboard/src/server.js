// 로컬 stdio MCP 서버 — 도구 status_dashboard 1개로 이 위키 자기 상태 통계를 노출.
// stdio only (원격/OAuth/HTTP/bearer 전부 제외 — spec §1). 공식 @modelcontextprotocol/sdk.

import { existsSync } from "node:fs";
import { join } from "node:path";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { computeWikiStats, defaultRepoRoot, pkgRoot } from "./wiki-stats.js";

// 도구 이름을 리터럴로 중앙화 — spec §6 verify_command (a) 가 아래 name 필드의 도구명 리터럴을 grep(정확히 1매치 기대).
const TOOL = {
  name: "status_dashboard",
  title: "Wiki Status Dashboard",
  description:
    "이 Loop Engineering 위키의 자기 상태 통계(sprint·activity·skill·concept·source·project 카운트)를 반환한다. " +
    "결정론 데이터레이어가 wiki/ 를 read-only 로 읽어 산출(LLM 0·네트워크 0).",
};

const repoRoot = defaultRepoRoot();
const distFile = join(pkgRoot(), "dist", "wiki-stats.json");

const server = new McpServer({ name: "m1-mcp-app-dashboard", version: "0.1.0" });

server.registerTool(
  TOOL.name,
  { title: TOOL.title, description: TOOL.description, inputSchema: {} },
  async () => {
    // 빌드 게이트(m1 미러): 빌드 산출물이 없으면 도구가 데이터를 거부한다. spec §4.
    if (!existsSync(distFile)) {
      return {
        isError: true,
        content: [
          {
            type: "text",
            text: `빌드 산출물(${distFile}) 없음 — 'npm run build' 를 먼저 실행하세요.`,
          },
        ],
      };
    }
    // 게이트 통과 → live 재계산 반환(산출물은 게이트, 데이터는 live·동일 데이터레이어).
    const stats = computeWikiStats(repoRoot);
    return { content: [{ type: "text", text: JSON.stringify(stats, null, 2) }] };
  }
);

const transport = new StdioServerTransport();
await server.connect(transport);
// stdout 은 JSON-RPC 전용 — 사람용 로그는 stderr 로.
console.error(`[server] m1-mcp-app-dashboard MCP(stdio) 연결됨. 도구: ${TOOL.name}`);
