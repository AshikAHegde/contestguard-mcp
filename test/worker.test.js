// Cell 3 (test/worker.test.js)
import { pool } from "../src/db/pool.js";
import { queue } from "../src/queue/queue.js";
import { isAnyLive } from "../src/services/liveFlag.js";

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// fake contest that ends in 1 hour
await pool.query(
  `INSERT INTO contests (id, name, start_time, end_time)
   VALUES (999999, 'Test contest', now(), now() + interval '1 hour')
   ON CONFLICT (id) DO NOTHING`
);

// 1. start job
await queue.add("start", { contestId: 999999 }, { jobId: "start-test-1" });
await wait(15000); // give the worker time (first run loads the embedding model)

let r = await pool.query("SELECT count(*) FROM problems WHERE contest_id = 999999");
console.log("after start -> problems:", r.rows[0].count, "(should be 2)");
console.log("after start -> live flag:", await isAnyLive(), "(should be true)");

// 2. end job
await queue.add("end", { contestId: 999999 }, { jobId: "end-test-1" });
await wait(5000);

r = await pool.query("SELECT count(*) FROM problems WHERE contest_id = 999999");
console.log("after end -> problems:", r.rows[0].count, "(should be 0)");
console.log("after end -> live flag:", await isAnyLive(), "(should be false)");

await pool.query("DELETE FROM contests WHERE id = 999999");
process.exit(0);