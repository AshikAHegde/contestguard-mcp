// Cell 8 (src/services/questionApi.js)
import { config } from "../config.js";

const SAMPLE = [
  { index: "A", name: "Two Sum Pairs", statement: "Given an array and a target, count pairs whose sum equals the target." },
  { index: "B", name: "Shortest Route", statement: "Given a weighted graph, find the shortest path from node 1 to node n." },
];

export async function getQuestions(contestId) {
  if (!config.questionServiceUrl) return SAMPLE;
  const res = await fetch(`${config.questionServiceUrl}/${contestId}`);
  return res.json(); // expected: [{ index, name, statement }]
}