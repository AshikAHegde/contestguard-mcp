// Cell 1 (test/clearAll.js)
import { pool } from "../src/db/pool.js";
import { endContest } from "../src/jobs/endContest.js";

const { rows } = await pool.query("SELECT DISTINCT contest_id FROM problems");
console.log("contests with stored problems:", rows);

for (const r of rows) await endContest(r.contest_id);
console.log("cleared");
process.exit(0);