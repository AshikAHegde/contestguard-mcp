// Cell 7 (src/jobs/endContest.js)
import { pool } from "../db/pool.js";
import { delLive } from "../services/liveFlag.js";

export async function endContest(contestId) {
  await pool.query("DELETE FROM problems WHERE contest_id = $1", [contestId]);
  await delLive(contestId);
}