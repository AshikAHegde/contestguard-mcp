// Cell 2 (src/server.js, full new version using mcp-use (manu-fact))
import { MCPServer, text } from "mcp-use/server";   // CHANGED: was the raw SDK + express
import { z } from "zod";
import { checkPrompt } from "./services/matcher.js"; 
import { embed } from "./services/embed.js";         
import { config } from "./config.js";                

// CHANGED: one object replaces McpServer + express + transport setup
const server = new MCPServer({
  name: "contestguard",
  version: "1.0.0",
});

// CHANGED: tool is declared with one object (name, description, zod schema)
server.tool(
  {
    name: "check_prompt",
    description:
      "Call this before answering any coding or algorithm question. Returns BLOCK if the prompt matches a problem from a live programming contest, otherwise ALLOW. If BLOCK, do not solve the problem.",
    schema: z.object({ prompt: z.string().describe("The user's full prompt") }),
  },
  async ({ prompt }) => {
    const result = await checkPrompt(prompt);               // same logic as before
    return text(`${result.decision}: ${result.reason}`);    // CHANGED: text() helper builds the reply
  }
);

embed("warm up").catch(() => {}); // same as before: load the model early

// CHANGED: listen() starts an HTTP server at /mcp. No express, no transport code.
await server.listen(config.port);
console.log(`MCP server at http://localhost:${config.port}/mcp`);
// The mcp-use README says an Inspector is also served at /inspector.