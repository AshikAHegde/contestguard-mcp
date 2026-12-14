// Cell 2 (test/matcher.test.js)
import { pool } from "../src/db/pool.js";
import { startContest } from "../src/jobs/startContest.js";
import { endContest } from "../src/jobs/endContest.js";
import { checkPrompt } from "../src/services/matcher.js";

await pool.query(
  `INSERT INTO contests (id, name, start_time, end_time)
   VALUES (999999, 'Test contest', now(), now() + interval '1 hour')
   ON CONFLICT (id) DO NOTHING`
);
await startContest(999999); // saves 2 sample questions + sets the flag

const similar = "Given an array and a target value, count the pairs whose sum equals the target.";
const different = "How do I bake a chocolate cake?";

console.log("similar prompt  ->", await checkPrompt(similar), "(should be BLOCK)");
console.log("different prompt ->", await checkPrompt(different), "(should be ALLOW)");

await endContest(999999);
console.log("after contest end ->", await checkPrompt(similar), "(should be ALLOW)");

await pool.query("DELETE FROM contests WHERE id = 999999");
process.exit(0);