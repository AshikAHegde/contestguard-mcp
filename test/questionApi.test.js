// Cell 9 (tests/questionApi.test.js)
import { getQuestions } from "../src/services/questionApi.js";

const qs = await getQuestions(2297);
console.log("questions:", qs.length);
console.log(qs[0]);