// Cell 4 (test/server.test.js)
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { pool } from "../src/db/pool.js";
import { startContest } from "../src/jobs/startContest.js";
import { endContest } from "../src/jobs/endContest.js";

// fake live contest
await pool.query(
  `INSERT INTO contests (id, name, start_time, end_time)
   VALUES (999999, 'Test contest', now(), now() + interval '1 hour')
   ON CONFLICT (id) DO NOTHING`
);
await startContest(999999);

// connect to the MCP server like an AI client would
const transport = new StdioClientTransport({ command: "node", args: ["src/server.js"] });
const client = new Client({ name: "test-client", version: "1.0.0" });
await client.connect(transport);

const tools = await client.listTools();
console.log("tools:", tools.tools.map((t) => t.name));

const ask = async (prompt) => {
  const res = await client.callTool({ name: "check_prompt", arguments: { prompt } });
  return res.content[0].text;
};

console.log("similar   ->", await ask("Given an array and a target value, count the pairs whose sum equals the target."));
console.log("different ->", await ask("How do I bake a chocolate cake?"));

await client.close();
await endContest(999999);
await pool.query("DELETE FROM contests WHERE id = 999999");
process.exit(0);