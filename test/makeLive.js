// Cell 1 (test/makeLive.js)
import { pool } from "../src/db/pool.js";
import { startContest } from "../src/jobs/startContest.js";

await pool.query(
  `INSERT INTO contests (id, name, start_time, end_time)
   VALUES (999999, 'Manual test', now(), now() + interval '1 hour')
   ON CONFLICT (id) DO UPDATE SET end_time = now() + interval '1 hour'`
);
await startContest(999999);
process.exit(0);    