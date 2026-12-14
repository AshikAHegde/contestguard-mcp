// Cell 8 (quick test, run: node test-conn.js, then delete the file)
import { pool } from "./src/db/pool.js";
import { redis } from "./src/queue/connection.js";

console.log((await pool.query("SELECT 1 AS ok")).rows);
console.log(await redis.ping());
process.exit(0);