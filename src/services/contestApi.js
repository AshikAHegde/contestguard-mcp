// Cell 6 (src/services/contestApi.js)
export async function getUpcomingContests() {
  const res = await fetch("https://codeforces.com/api/contest.list?gym=false");
  const data = await res.json();
  if (data.status !== "OK") throw new Error("Contest API failed");

  return data.result
    .filter((c) => c.phase === "BEFORE" || c.phase === "CODING")
    .map((c) => ({
      id: c.id,
      name: c.name,
      startMs: c.startTimeSeconds * 1000,
      endMs: (c.startTimeSeconds + c.durationSeconds) * 1000,
    }));
}
