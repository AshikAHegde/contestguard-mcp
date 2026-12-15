// Cell 8 (src/services/questionApi.js)
import { config } from "../config.js";

const SAMPLE = [
  { index: "A", name: "Two Sum Pairs", statement: "Given an array and a target, count pairs whose sum equals the target." },
  { index: "B", name: "Shortest Route", statement: "Given a weighted graph, find the shortest path from node 1 to node n." },
  { index: "C", name: "Longest Increasing Run", statement: "Given an array of integers, find the length of the longest strictly increasing subsequence." },
  { index: "D", name: "Balanced Brackets", statement: "Given a string of brackets, check if every opening bracket has a matching closing bracket in the correct order." },
  { index: "E", name: "Coin Change Ways", statement: "Given coin values and a target amount, count the number of ways to make the amount using unlimited coins." },
  { index: "F", name: "Island Counter", statement: "Given a grid of 0s and 1s, count the number of connected groups of 1s, where cells connect up, down, left and right." },
  { index: "G", name: "Maximum Subarray Sum", statement: "Given an array of integers that may include negatives, find the contiguous subarray with the largest sum." },
  { index: "H", name: "Palindrome Splits", statement: "Given a string, find the minimum number of cuts needed so that every piece is a palindrome." },
  { index: "I", name: "Course Order", statement: "Given courses and prerequisite pairs, print a valid order to take all courses, or say it is impossible if there is a cycle." },
  { index: "J", name: "Meeting Rooms", statement: "Given a list of meeting start and end times, find the minimum number of rooms needed so no meetings overlap in a room." },
];

export async function getQuestions(contestId) {
  if (!config.questionServiceUrl) return SAMPLE;
  const res = await fetch(`${config.questionServiceUrl}/${contestId}`);
  return res.json(); // expected: [{ index, name, statement }]
}