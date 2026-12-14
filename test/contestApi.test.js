// Cell 7 (tests/contestApi.test.js)
import { getUpcomingContests } from "../src/services/contestApi.js";

const contests = await getUpcomingContests();
console.log("contests found:", contests.length);
for (const c of contests) {
  console.log(c.id, c.name, new Date(c.startMs).toLocaleString() , new Date(c.endMs).toLocaleString());
}
