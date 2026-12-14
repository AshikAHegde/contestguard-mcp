// Cell 6 (src/db/pool.js)
import pg from "pg";
import { config } from "../config.js";

export const pool = new pg.Pool({ connectionString: config.databaseUrl });

//connection with neon postgress  