// Cell 6 (tests/startContest.test.js)
import { startContest } from "../src/jobs/startContest.js";
import { pool } from "../src/db/pool.js";
import { isAnyLive } from "../src/services/liveFlag.js";

// fake contest so the test does not need a real one
await pool.query(
  `INSERT INTO contests (id, name, start_time, end_time)
   VALUES (999999, 'Test contest', now(), now() + interval '1 hour')
   ON CONFLICT (id) DO NOTHING`
);

await startContest(999999);

const { rows } = await pool.query("SELECT count(*) FROM problems WHERE contest_id = 999999");
console.log("problems saved:", rows[0].count, "(should be 2)");
console.log("live flag:", await isAnyLive(), "(should be true)");
process.exit(0);