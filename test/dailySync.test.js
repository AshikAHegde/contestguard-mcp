// Cell 4 (tests/dailySync.test.js)
import { dailySync } from "../src/jobs/dailySync.js";
import { pool } from "../src/db/pool.js";
import { queue } from "../src/queue/queue.js";

const count = await dailySync();
console.log("contests synced:", count);

const { rows } = await pool.query("SELECT count(*) FROM contests");
console.log("rows in Table 1:", rows[0].count);

const delayed = await queue.getDelayed();
console.log("waiting timers:", delayed.map((j) => j.id));
process.exit(0);