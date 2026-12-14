// Cell 3 (src/jobs/dailySync.js)
import { pool } from "../db/pool.js";
import { queue } from "../queue/queue.js";
import { getUpcomingContests } from "../services/contestApi.js";

const BUFFER_MS = 15 * 60 * 1000; // extra 15 minutes after the end

async function scheduleJob(name, contestId, delay) {
  const jobId = `${name}-${contestId}`;

  const old = await queue.getJob(jobId);
  if (old) {
    const state = await old.getState();
    if (state !== "delayed") return; // already ran or running, skip
    await old.remove(); // still waiting, replace it with the new time
  }

  await queue.add(name, { contestId }, {
    jobId,
    delay,
    attempts: 3,
    backoff: { type: "exponential", delay: 5000 },
    removeOnComplete: { age: 60 * 60 * 24 * 30 },
  });
}

export async function dailySync() {
  const contests = await getUpcomingContests();
  const now = Date.now();

  for (const c of contests) {
    await pool.query(
      `INSERT INTO contests (id, name, start_time, end_time)
       VALUES ($1, $2, to_timestamp($3 / 1000.0), to_timestamp($4 / 1000.0))
       ON CONFLICT (id) DO UPDATE
       SET name = EXCLUDED.name,
           start_time = EXCLUDED.start_time,
           end_time = EXCLUDED.end_time`,
      [c.id, c.name, c.startMs, c.endMs]
    );

    await scheduleJob("start", c.id, Math.max(c.startMs - now, 0));
    await scheduleJob("end", c.id, Math.max(c.endMs - now + BUFFER_MS, 0));
  }

  return contests.length;
}

