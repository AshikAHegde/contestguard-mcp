// Cell 4 (src/services/liveFlag.js)
import { redis } from "../queue/connection.js";

const PREFIX = "contest:live:";

export async function setLive(contestId, ttlSeconds) {
  await redis.set(PREFIX + contestId, String(contestId), "EX", ttlSeconds);
}

export async function delLive(contestId) {
  await redis.del(PREFIX + contestId);
}

export async function isAnyLive() {
  let cursor = "0";
  do {
    const [next, keys] = await redis.scan(
      cursor,
      "MATCH",
      PREFIX + "*",
      "COUNT",
      100,
    );
    if (keys.length > 0) return true;
    cursor = next;
  } while (cursor !== "0");
  return false;
}
