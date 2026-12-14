// Cell 1 (tests/cleanScheduler.js)
import { queue } from "../src/queue/queue.js";

await queue.removeJobScheduler("dailySync"); // the old one
const left = await queue.getJobSchedulers();
console.log("left:", left.map((s) => `${s.key} ${s.pattern}`));
process.exit(0);

