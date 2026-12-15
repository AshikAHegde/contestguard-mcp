// Cell 3 (src/server.js)
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { checkPrompt } from "./services/matcher.js";
import { embed } from "./services/embed.js";

const server = new McpServer({ name: "contestguard", version: "1.0.0" });

server.registerTool( 
  "check_prompt",
  {
    description:
      "Call this before answering any coding or algorithm question. Returns BLOCK if the prompt matches a problem from a live programming contest, otherwise ALLOW. If BLOCK, do not solve the problem.",
    inputSchema: { prompt: z.string().describe("The user's full prompt") },   
  },
  async ({ prompt }) => {
    const result = await checkPrompt(prompt);
    return {
      content: [{ type: "text", text: `${result.decision}: ${result.reason}` }],
    };
  }
);

embed("warm up").catch(() => {}); // load the model early
await server.connect(new StdioServerTransport());
console.error("ContestGuard MCP server running");
