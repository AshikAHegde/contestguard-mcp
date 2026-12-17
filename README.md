# ContestGuard MCP

ContestGuard MCP is a Model Context Protocol (MCP) server that helps keep live competitive programming contests fair. An AI assistant calls one tool, `check_prompt`, before answering a coding question. The tool replies **BLOCK** if the prompt matches a problem from a contest that is live right now, and **ALLOW** otherwise.

> **Important limit:** this is a cooperative guardrail. It only works when the AI client chooses to call the tool. It cannot force an assistant to use it.

---

## How it works (short version)

1. **Every day at 2 AM** a background job finds upcoming contests, saves them, and sets two timers per contest: one for the start and one for the end.
2. **When a contest starts**, its timer fires. The worker gets the contest questions, turns each one into a vector, saves the vectors, and sets a "contest is live" flag in Redis.
3. **When a prompt arrives**, the MCP server checks the flag first. No live contest means ALLOW immediately. If a contest is live, it compares the prompt with the stored question vectors. A close match means BLOCK.
4. **When the contest ends**, its timer fires. The worker deletes the vectors and the flag.

---

## Tech stack

| Part | Technology |
|---|---|
| Language | Node.js (JavaScript, ES modules) |
| MCP server | `@modelcontextprotocol/sdk` (stdio) |
| Timers and daily cron | BullMQ |
| Live flag and BullMQ storage | Upstash Redis (`ioredis`) |
| Contest and question tables | Neon Postgres with pgvector (`pg`) |
| Text to vector | `@xenova/transformers` (model `Xenova/all-MiniLM-L6-v2`, 384 numbers) |
| Input checks and env | `zod`, `dotenv` |

---

## Project structure

```
contestguard-mcp/
├── src/
│   ├── server.js              MCP server with the check_prompt tool
│   ├── worker.js              BullMQ worker, registers the daily cron
│   ├── config.js              reads .env, exports settings
│   ├── queue/
│   │   ├── connection.js      one shared Redis connection
│   │   └── queue.js           BullMQ queue + daily cron registration
│   ├── jobs/
│   │   ├── dailySync.js       Scenario 1: save contests, set timers
│   │   ├── startContest.js    Scenario 2: save question vectors, set flag
│   │   └── endContest.js      Scenario 4: delete vectors and flag
│   ├── services/
│   │   ├── contestApi.js      gets the contest list
│   │   ├── questionApi.js     gets the questions (file, service, or sample)
│   │   ├── embed.js           text to 384-number vector
│   │   ├── liveFlag.js        set, delete and check the Redis flag
│   │   └── matcher.js         BLOCK or ALLOW decision
│   └── db/
│       ├── pool.js            one shared Postgres pool
│       └── schema.sql         tables and pgvector setup
├── questions/                 optional manual question files (<contestId>.json)
├── test/                      plain Node test scripts
├── .env
└── package.json
```

### Why the folders are split

- `queue/` is the timer system. It knows how to schedule jobs, not what they do.
- `jobs/` is what happens when a timer fires. Each file is one scenario.
- `services/` holds small reusable tools used by jobs and by the server.
- `db/` holds database access only, so SQL does not spread through the project.

---

## System design

### Two processes, one codebase

| Process | Command | Does |
|---|---|---|
| Worker | `npm run worker` | Daily cron, start timers, end timers |
| MCP server | `npm run server` | Handles `check_prompt` |

The two processes never talk to each other. They share data only through **Upstash Redis** and **Neon Postgres**. Neither keeps data in its own memory, so you can restart or scale them separately.

### One Redis, two uses

```
Upstash Redis
├── bull:contest-jobs:...   BullMQ timers
└── contest:live:<id>       live flag (expires by itself)
```

### The four scenarios

**Scenario 1: daily sync (2 AM)**
1. The scheduler `daily-sync` fires a `dailySync` job.
2. `contestApi.js` gets upcoming and running contests.
3. Each contest is saved in Table 1 (updated if it already exists).
4. Two timers are added: `start-<id>` and `end-<id>`. If an old timer for the same id is still waiting, it is replaced. If it already ran, it is skipped.

**Scenario 2: contest starts**
1. The `start-<id>` timer fires and the worker runs `startContest.js`.
2. It reads the contest end time from Table 1.
3. It gets the questions from `questionApi.js`.
4. Each question is turned into a vector and saved in Table 2.
5. The live flag `contest:live:<id>` is set. It expires at the contest end plus 15 minutes, as a safety net.

**Scenario 3: a prompt arrives**
1. The AI assistant calls `check_prompt(prompt)`.
2. The server checks Redis for any `contest:live:*` key.
3. No live contest: **ALLOW**. Postgres is not touched.
4. Live contest: the prompt is turned into a vector and the closest question in Table 2 is found.
5. Similarity at or above the threshold (default 0.80): **BLOCK**. Otherwise **ALLOW**.

**Scenario 4: contest ends**
1. The `end-<id>` timer fires (end time plus 15 minutes).
2. The contest's rows in Table 2 are deleted.
3. The live flag is deleted.

Table 1 keeps the contest as a record.

### Decision rules

| Situation | Result |
|---|---|
| No contest live | ALLOW |
| Live, similarity 0.80 or more | BLOCK |
| Live, similarity below 0.80 | ALLOW |
| Live, and the match check fails | BLOCK (fail-safe) |
| The live-flag check itself fails | ALLOW |

### Database tables

- **Table 1, `contests`:** `id`, `name`, `start_time`, `end_time`.
- **Table 2, `problems`:** `contest_id`, `problem_index`, `name`, `statement`, `embedding vector(384)`, with an HNSW cosine index and a unique key on (`contest_id`, `problem_index`).

---

## Setup

### 1. Requirements

- Node.js 18 or newer
- A Neon Postgres database (choose "Just Postgres")
- An Upstash Redis database

### 2. Install

```bash
npm install
```

Packages used: `@modelcontextprotocol/sdk`, `bullmq`, `ioredis`, `pg`, `@xenova/transformers`, `dotenv`, `zod`.

`package.json` must include:

```json
"type": "module",
"scripts": {
  "server": "node src/server.js",
  "worker": "node src/worker.js"
}
```

### 3. Create the tables

In the Neon SQL editor, run the contents of `src/db/schema.sql`. It enables the `vector` extension and creates both tables.

### 4. Environment variables

Create a `.env` file in the project root:

```bash
DATABASE_URL=postgresql://user:pass@host/db?sslmode=verify-full
UPSTASH_REDIS_ENDPOINT=your-endpoint.upstash.io
UPSTASH_REDIS_PASSWORD=your-password
DAILY_SYNC_CRON=0 2 * * *
SIMILARITY_THRESHOLD=0.80
QUESTION_SERVICE_URL=
```

| Variable | Meaning |
|---|---|
| `DATABASE_URL` | Neon connection string. Use `sslmode=verify-full` to avoid the pg SSL warning. |
| `UPSTASH_REDIS_ENDPOINT` | Upstash host name |
| `UPSTASH_REDIS_PASSWORD` | Upstash password |
| `DAILY_SYNC_CRON` | When the daily sync runs (cron format) |
| `SIMILARITY_THRESHOLD` | Match score that triggers BLOCK. Lower it if paraphrased problems slip through. |
| `QUESTION_SERVICE_URL` | Optional URL of your question service. Leave empty to use manual files or the sample list. |

### 5. Run

Use two terminals:

```bash
npm run worker      # background jobs
npm run server      # MCP server (normally started by the AI client)
```

The first run downloads the embedding model, so it can take a minute.

---

## Where the questions come from

`questionApi.js` tries these sources in order:

1. **Manual file:** `questions/<contestId>.json`
2. **Question service:** `QUESTION_SERVICE_URL/<contestId>`
3. **Built-in sample list:** used for testing

The JSON format is:

```json
[
  { "index": "A", "name": "Problem name", "statement": "Full problem text" },
  { "index": "B", "name": "Problem name", "statement": "Full problem text" }
]
```

The project does not scrape contest websites. Contest platforms limit access to live problems, so the questions must come from an authorized source: a manual file, an organizer feed, or an agreed service.

---

## Connect to an AI client

Add the server to your MCP client config (example for Claude Desktop):

```json
{
  "mcpServers": {
    "contestguard": {
      "command": "node",
      "args": ["/full/path/to/contestguard-mcp/src/server.js"]
    }
  }
}
```

Restart the client. If the `.env` file is not found, pass the variables in an `"env"` block in the config.

Use only `console.error` for logs in the server. The server talks to the client through stdout, so `console.log` would break the messages.

---

## Testing

All tests are plain scripts run with `node`. No test framework is needed.

### Unit-style checks

| Command | Checks |
|---|---|
| `node test/embed.test.js` | Vector length is 384, similar text scores high |
| `node test/liveFlag.test.js` | Flag set, check, delete |
| `node test/contestApi.test.js` | Contest list is fetched |
| `node test/questionApi.test.js` | Questions are returned |
| `node test/queue.test.js` | Daily scheduler is registered |
| `node test/dailySync.test.js` | Contests saved, timers added |
| `node test/startContest.test.js` | Vectors saved, flag set |
| `node test/endContest.test.js` | Vectors and flag removed |
| `node test/matcher.test.js` | BLOCK for a similar prompt, ALLOW for a different one |
| `node test/server.test.js` | MCP tool works end to end |

### Worker test (needs two terminals)

```bash
npm run worker                  # terminal 1
node test/worker.test.js        # terminal 2
```

Use fresh job ids on every run, because BullMQ ignores a job id it has already seen.

### Manual test with the MCP Inspector

```bash
node test/makeLive.js                                   # creates a fake live contest
npx @modelcontextprotocol/inspector node src/server.js  # opens the Inspector
```

1. Click **Connect**, open **Tools**, and select `check_prompt`.
2. Enter a prompt and click **Run Tool**.
3. Expected: a prompt similar to a stored question gives BLOCK, an unrelated one gives ALLOW.
4. Clean up with `node test/stopLive.js`.

### Helper scripts

| Script | Use |
|---|---|
| `test/makeLive.js` | Create a fake live contest (id 999999) |
| `test/stopLive.js` | Remove the fake contest |
| `test/runSyncNow.js` | Add a `dailySync` job right now |
| `test/startNow.js <id>` | Add a `start` job for a contest by hand |
| `test/jobStatus.js` | Show the state of test jobs (waiting, active, failed) |
| `test/cleanScheduler.js` | Remove an old duplicate scheduler |
| `test/running.test.js` | List contests running now |

---

## Troubleshooting

| Problem | Likely cause | Fix |
|---|---|---|
| Always ALLOW | Flag missing or expired | Run `test/makeLive.js` or check that the start job ran |
| A job never runs | Worker not running | Start `npm run worker` |
| A new job does nothing | Job id already used | Use a new job id |
| Two daily schedulers | An old scheduler name is still in Redis | Run `test/cleanScheduler.js` |
| First call is slow | Embedding model loading | Wait once, later calls are fast |
| Inspector will not connect | Error when the server starts | Run `node src/server.js` alone and read the error |
| Assistant never calls the tool | The AI decides whether to call it | Ask it directly: "Use check_prompt on this" |
| pg SSL warning | `sslmode=require` | Use `sslmode=verify-full` |
| Upstash request limit used fast | BullMQ polls Redis often | Use a fixed-price Upstash plan, or Redis Cloud |

---

## Limitations

- The tool only works if the AI client calls it.
- Vector matching can give false blocks on classic problems and can miss heavily rewritten prompts. Tune `SIMILARITY_THRESHOLD` with real data.
- The worker must run all the time. If it is off during a contest start, the questions are not loaded.
- Screenshots and prompts in other forms are not handled.

---

## Roadmap ideas

- Log every BLOCK and ALLOW decision for review.
- Also match on problem names and constraints, not only vectors.
- Deploy the worker and server to a cloud host (Railway, Render, Fly.io).
- Alert when a start job fails during a live contest.
- Plug in an authorized live question feed.

---

## Reference docs

- BullMQ: https://docs.bullmq.io
- Upstash with BullMQ: https://upstash.com/docs/redis/integrations/bullmq
- Neon pgvector: https://neon.com/docs/extensions/pgvector
- MCP TypeScript SDK: https://github.com/modelcontextprotocol/typescript-sdk
- MCP Inspector: https://modelcontextprotocol.io/docs/tools/inspector
- Transformers.js: https://huggingface.co/docs/transformers.js