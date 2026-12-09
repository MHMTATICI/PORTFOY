// Queue the next markets run with the built-in GITHUB_TOKEN.
// Skipped when another markets run is already queued or running.

const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || "";
const repo = process.env.GITHUB_REPOSITORY || "";
const me = Number(process.env.GITHUB_RUN_ID || 0);
const checkOnly = process.argv.includes("--check");

if (!token || !repo) {
  console.error("GITHUB_TOKEN and GITHUB_REPOSITORY are required.");
  process.exit(checkOnly ? 0 : 1);
}

const headers = {
  Authorization: `Bearer ${token}`,
  Accept: "application/vnd.github+json",
  "X-GitHub-Api-Version": "2022-11-28",
  "User-Agent": "portfoy-markets",
};

const runs = await listRuns();
const active = runs.filter((run) => run.id !== me && run.status !== "completed");

if (checkOnly) {
  const busy = active.some((run) => run.status === "in_progress");
  console.log(busy ? "yield" : "run");
  process.exit(0);
}

if (active.length > 0) {
  console.log(`skip; already active: ${active.map((run) => `${run.id}:${run.status}`).join(" | ")}`);
  process.exit(0);
}

const res = await fetch(`https://api.github.com/repos/${repo}/actions/workflows/markets.yml/dispatches`, {
  method: "POST",
  headers: { ...headers, "Content-Type": "application/json" },
  body: JSON.stringify({ ref: "main" }),
});
if (res.status !== 204) {
  console.error(`dispatch failed: ${res.status} ${await res.text()}`);
  process.exit(1);
}
console.log("dispatched markets");

async function listRuns() {
  const url = `https://api.github.com/repos/${repo}/actions/workflows/markets.yml/runs?per_page=20`;
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error(`list runs ${res.status} ${await res.text()}`);
  const data = await res.json();
  return data.workflow_runs || [];
}
