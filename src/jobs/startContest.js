// Cell 5 (src/jobs/startContest.js)
import { pool } from "../db/pool.js";
import { getQuestions } from "../services/questionApi.js";
import { embed } from "../services/embed.js";
import { setLive } from "../services/liveFlag.js";
        
export async function startContest(contestId) {
  const found = await pool.query("SELECT end_time FROM contests WHERE id = $1", [contestId]);
  if (found.rows.length === 0) throw new Error(`Contest ${contestId} not in Table 1`);

  const questions = await getQuestions(contestId);

  for (const q of questions) {
    const vec = await embed(`${q.name}. ${q.statement}`);
    await pool.query(
      `INSERT INTO problems (contest_id, problem_index, name, statement, embedding)
       VALUES ($1, $2, $3, $4, $5::vector)
       ON CONFLICT (contest_id, problem_index) DO UPDATE
       SET name = EXCLUDED.name,
           statement = EXCLUDED.statement,
           embedding = EXCLUDED.embedding`,
      [contestId, q.index, q.name, q.statement, JSON.stringify(vec)]
    );
  }

  const endMs = new Date(found.rows[0].end_time).getTime();
  const ttl = Math.ceil((endMs - Date.now()) / 1000) + 15 * 60;
  await setLive(contestId, Math.max(ttl, 60));
}
