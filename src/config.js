// Cell 1 (top of src/config.js, replace the dotenv import)
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const here = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(here, "..", ".env") });
export const config = {
  databaseUrl: process.env.DATABASE_URL,
  redisHost: process.env.UPSTASH_REDIS_ENDPOINT,
  redisPassword: process.env.UPSTASH_REDIS_PASSWORD,
  dailySyncCron: process.env.DAILY_SYNC_CRON || "0 2 * * *",
  threshold: Number(process.env.SIMILARITY_THRESHOLD || 0.8),
  questionServiceUrl: process.env.QUESTION_SERVICE_URL,
};
