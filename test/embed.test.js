// Cell 3 (tests/embed.test.js)
import { embed } from "../src/services/embed.js";

const dot = (a, b) => a.reduce((sum, x, i) => sum + x * b[i], 0);

const a = await embed("Find the shortest path in a graph");
const d = await embed("Find the shortest path in a graph");
const b = await embed("Compute minimum distance between nodes in a graph");
const c = await embed("Best recipe for chocolate cake");

console.log("vector length:", a.length, "(should be 384)");
console.log("similar texts:", dot(a, d).toFixed(2), "(should be v high)");
console.log("similar texts:", dot(a, b).toFixed(2), "(should be high)");
console.log("different texts:", dot(a, c).toFixed(2), "(should be low)");

