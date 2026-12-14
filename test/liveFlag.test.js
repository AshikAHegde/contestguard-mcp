// Cell 5 (tests/liveFlag.test.js)
import { setLive, delLive, isAnyLive } from "../src/services/liveFlag.js";

await delLive(999999);
console.log("before set:", await isAnyLive(), "(should be false)");

await setLive(999999, 60);
console.log("after set:", await isAnyLive(), "(should be true)");

await delLive(999999);
console.log("after delete:", await isAnyLive(), "(should be false)");

process.exit(0);