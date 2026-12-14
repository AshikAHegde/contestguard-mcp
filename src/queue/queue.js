// Cell 1 (src/queue/queue.js)
import { Queue } from "bullmq";
import { redis } from "./connection.js";
import { config } from "../config.js";

export const queue = new Queue("contest-jobs", { connection: redis });

export async function registerDailySync() {
  await queue.upsertJobScheduler(
    "daily-sync",
    { pattern: config.dailySyncCron },
    { name: "dailySync", data: {} }
  );
}

// connection with   upstash redis   to make   bullmq queue 