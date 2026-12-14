// Cell 8 (tests/endContest.test.js)
import { endContest } from "../src/jobs/endContest.js";
import { pool } from "../src/db/pool.js";
import { isAnyLive } from "../src/services/liveFlag.js";

await endContest(999999);

const { rows } = await pool.query("SELECT count(*) FROM problems WHERE contest_id = 999999");
console.log("problems left:", rows[0].count, "(should be 0)");
console.log("live flag:", await isAnyLive(), "(should be false)");

await pool.query("DELETE FROM contests WHERE id = 999999"); // remove the fake contest
process.exit(0);