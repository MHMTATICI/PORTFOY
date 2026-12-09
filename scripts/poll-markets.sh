#!/usr/bin/env bash
# One markets run. Publish every 3 minutes while equity futures are open
# (including the overnight session) and about every 15 minutes when they are
# shut. A run stops after about 5h45m; the final step dispatches the successor.
# This does not touch prices.json or the data branch.
set -euo pipefail
cd "$(dirname "$0")/.."

decision="$(node scripts/dispatch-markets.mjs --check || echo run)"
if [ "$decision" = "yield" ]; then
  echo "Another markets loop is already running; exiting."
  exit 0
fi

node scripts/dispatch-markets.mjs || echo "Could not queue the successor yet; the final step will retry."

start_epoch="$(date +%s)"
handoff_at="$((start_epoch + 345 * 60 - 90))"

publish_markets() {
  local tmp origin header code
  tmp="$(mktemp -d)"
  cp markets.json "$tmp/markets.json"
  git -C "$tmp" init -q -b markets-publish
  git -C "$tmp" config user.name "github-actions[bot]"
  git -C "$tmp" config user.email "41898282+github-actions[bot]@users.noreply.github.com"
  git -C "$tmp" add markets.json
  git -C "$tmp" commit -q -m "Update markets"
  origin="$(git remote get-url origin)"
  git -C "$tmp" remote add origin "$origin"
  header="$(git config --local --get http.https://github.com/.extraheader || true)"
  if [ -n "$header" ]; then
    git -C "$tmp" config http.https://github.com/.extraheader "$header"
  fi
  git -C "$tmp" push --force origin HEAD:markets
  code=$?
  rm -rf "$tmp"
  return "$code"
}

while true; do
  now="$(date +%s)"
  if [ "$now" -ge "$handoff_at" ]; then
    echo "Approaching the 5h45m handoff; the final step starts the successor."
    exit 0
  fi

  echo "poll $(date -u +%H:%M:%SZ)"
  rm -f /tmp/markets.prev.json /tmp/markets.status
  if git fetch origin markets && git show origin/markets:markets.json > /tmp/markets.prev.json; then
    :
  else
    rm -f /tmp/markets.prev.json
  fi

  if ! node scripts/update-markets.mjs --previous /tmp/markets.prev.json --out markets.json | tee /tmp/markets.status; then
    echo "Market fetch failed; retrying in 3 minutes."
    sleep 180
    continue
  fi

  status="$(tail -n 1 /tmp/markets.status)"
  if [ "$status" = "changed" ]; then
    if ! publish_markets; then
      echo "Publish failed; retrying next poll."
    fi
  fi

  # Sunday 18:00 New York through Friday 17:00, with a 17:00–18:00 halt.
  futures="$(node -e '
const ny = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", hour: "2-digit", minute: "2-digit", hourCycle: "h23", weekday: "short" });
const parts = Object.fromEntries(ny.formatToParts(new Date()).map((p) => [p.type, p.value]));
const mins = Number(parts.hour) * 60 + Number(parts.minute);
const day = parts.weekday;
const open = day === "Sat" ? false : day === "Sun" ? mins >= 18 * 60 : day === "Fri" ? mins < 17 * 60 : mins < 17 * 60 || mins >= 18 * 60;
process.stdout.write(open ? "1" : "0");
')"
  now="$(date +%s)"
  if [ "$futures" = "1" ]; then interval=180; else interval=900; fi
  remain="$((handoff_at - now))"
  if [ "$remain" -le 30 ]; then
    echo "Approaching the 5h45m handoff; the final step starts the successor."
    exit 0
  fi
  sleep_for="$interval"
  if [ "$sleep_for" -ge "$remain" ]; then
    echo "The next wait would cross the run cap; handing off."
    exit 0
  fi
  echo "sleep ${sleep_for}s"
  sleep "$sleep_for"
done
