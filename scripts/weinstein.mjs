// Weinstein stage from weekly closes.
//
// Yahoo weekly closes, about two years. The average is a 30-week SMA.
// Its slope is that average now versus the same average four weeks earlier.
// A move smaller than 0.5% over those four weeks is flat.
//
// Stage 2: the last close is above a rising average.
// Stage 4: the last close is below a falling average.
// Stage 1: the average is flat after a decline, or price is around a flat
//          average and was below it four weeks ago.
// Stage 3: the average is flat or rolling over after an advance, or price
//          is around it and was above it four weeks ago.
//
// Fewer than 10 weekly closes is unknown ("—"). From 10 weeks up to a full
// 30-week slope (34 closes) the same rule runs on the weeks that exist and
// the stage is marked estimated.

const FLAT = 0.005;
const LOOKBACK = 4;
const MIN_WEEKS = 10;
const FULL_WEEKS = 30 + LOOKBACK;

export function weinsteinStage(closes) {
  const px = (closes || []).filter((n) => typeof n === "number" && n > 0);
  if (px.length < MIN_WEEKS) return { stage: "—", estimated: false, weeks: px.length };
  const window = Math.min(30, px.length - LOOKBACK);
  if (window < 6) return { stage: "—", estimated: false, weeks: px.length };
  const sma = (end) => {
    let sum = 0;
    for (let i = end - window + 1; i <= end; i++) sum += px[i];
    return sum / window;
  };
  const last = px.length - 1;
  const smaNow = sma(last);
  const smaThen = sma(last - LOOKBACK);
  const slope = (smaNow - smaThen) / smaThen;
  let prior = 0;
  if (last - 2 * LOOKBACK >= window - 1) prior = (smaThen - sma(last - 2 * LOOKBACK)) / sma(last - 2 * LOOKBACK);
  const price = px[last];
  const fromBelow = px[last - LOOKBACK] < smaThen;
  const rising = slope > FLAT;
  const falling = slope < -FLAT;
  let stage = "1";
  if (rising && price > smaNow) stage = "2";
  else if (falling && price < smaNow) stage = "4";
  else if (prior > FLAT || (!fromBelow && prior >= -FLAT)) stage = "3";
  else stage = "1";
  return { stage, estimated: px.length < FULL_WEEKS, weeks: px.length };
}

export async function computeStages(tickers) {
  const stages = {};
  let cursor = 0;
  const workers = Array.from({ length: Math.min(4, tickers.length) }, async () => {
    while (cursor < tickers.length) {
      const ticker = tickers[cursor];
      cursor += 1;
      const closes = await weeklyCloses(ticker);
      stages[ticker] = weinsteinStage(closes);
      console.error(`stage ${ticker} ${stages[ticker].stage}${stages[ticker].estimated ? "*" : ""} ${stages[ticker].weeks}w`);
    }
  });
  await Promise.all(workers);
  return Object.fromEntries(Object.keys(stages).sort().map((ticker) => [ticker, stages[ticker]]));
}

async function weeklyCloses(ticker) {
  const urls = [
    `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(ticker)}?interval=1wk&range=2y`,
    `https://query2.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(ticker)}?interval=1wk&range=2y`,
  ];
  for (const url of urls) {
    const body = await getJson(url);
    const closes = body?.chart?.result?.[0]?.indicators?.quote?.[0]?.close;
    if (Array.isArray(closes) && closes.some((n) => n > 0)) return closes;
  }
  return [];
}

async function getJson(url) {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0 (compatible; portfoy-prices/1.0)", Accept: "application/json" } });
      if (res.status === 429 && attempt === 0) {
        await new Promise((r) => setTimeout(r, 1000));
        continue;
      }
      if (!res.ok) return null;
      return await res.json();
    } catch {
      return null;
    }
  }
  return null;
}

function selfTest() {
  const up = Array.from({ length: 40 }, (_, i) => 100 + i);
  const down = Array.from({ length: 40 }, (_, i) => 200 - i);
  const short = Array.from({ length: 8 }, (_, i) => 50 + i);
  const mid = Array.from({ length: 16 }, (_, i) => 20 + i * 0.4);
  const a = weinsteinStage(up);
  const b = weinsteinStage(down);
  const c = weinsteinStage(short);
  const d = weinsteinStage(mid);
  if (a.stage !== "2" || a.estimated) throw new Error(`rising expected 2, got ${JSON.stringify(a)}`);
  if (b.stage !== "4" || b.estimated) throw new Error(`falling expected 4, got ${JSON.stringify(b)}`);
  if (c.stage !== "—") throw new Error(`short expected —, got ${JSON.stringify(c)}`);
  if (d.stage === "—" || !d.estimated) throw new Error(`mid history expected an estimate, got ${JSON.stringify(d)}`);
  console.error("weinstein self-test ok");
}

if (process.argv.includes("--self-test")) {
  selfTest();
}
