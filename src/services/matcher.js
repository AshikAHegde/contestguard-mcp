// Cell 1 (src/services/matcher.js)
import { pool } from "../db/pool.js";
import { embed } from "./embed.js";
import { isAnyLive } from "./liveFlag.js";
import { config } from "../config.js";

export async function matchPrompt(prompt) {
  const vec = await embed(prompt);

  // closest question in Table 2 (cosine distance)
  const { rows } = await pool.query(
    `SELECT name, 1 - (embedding <=> $1::vector) AS similarity
     FROM problems
     ORDER BY embedding <=> $1::vector
     LIMIT 1`,
    [JSON.stringify(vec)],
  );

  if (rows.length === 0) return { decision: "ALLOW", similarity: 0 };

  const similarity = Number(rows[0].similarity);
  if (similarity >= config.threshold) {
    return { decision: "BLOCK", similarity, problem: rows[0].name };
  }
  return { decision: "ALLOW", similarity };
}

export async function checkPrompt(prompt) {
  // Step 1: is any contest live?
  let live;
  try {
    live = await isAnyLive();
  } catch (err) {
    console.error("flag check failed:", err.message);
    return { decision: "ALLOW", reason: "Could not check contest status" };
  }
  if (!live) return { decision: "ALLOW", reason: "No contest is live" };

  // Step 2: compare with the live contest questions
  try {
    const m = await matchPrompt(prompt);
    if (m.decision === "BLOCK") {
      return {
        decision: "BLOCK",
        reason: `Matches a live contest problem: ${m.problem}`,
        similarity: m.similarity,
      };
    }
    return {
      decision: "ALLOW",
      reason: "No match with live contest problems",
      similarity: m.similarity,
    };
  } catch (err) {
    console.error("match failed:", err.message);
    return {
      decision: "BLOCK",
      reason: "Contest is live and the check failed",
    };
  }
}
