// Cell 1 (src/worker.js)
import { Worker } from "bullmq";
import { redis } from "./queue/connection.js";
import { registerDailySync } from "./queue/queue.js";
import { dailySync } from "./jobs/dailySync.js";
import { startContest } from "./jobs/startContest.js";
import { endContest } from "./jobs/endContest.js";

const worker = new Worker(
  "contest-jobs",
  async (job) => {
    console.log(`[start] ${job.name}`, job.data);

    if (job.name === "dailySync") return dailySync();
    if (job.name === "start") return startContest(job.data.contestId);
    if (job.name === "end") return endContest(job.data.contestId);

    throw new Error(`Unknown job: ${job.name}`);
  },
  {
    connection: redis,
    drainDelay: 30, // when the queue is empty, wait 30s between checks (saves Upstash requests)
  }
);

worker.on("completed", (job) => console.log(`[done] ${job.name}`));
worker.on("failed", (job, err) => console.log(`[failed] ${job?.name}: ${err.message}`));

await registerDailySync();
console.log("Worker running. Waiting for jobs...");

async function shutdown() {
  console.log("Stopping worker...");
  await worker.close();
  process.exit(0);
}
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);