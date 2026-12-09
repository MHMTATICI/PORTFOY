// Markets overview quotes for the `markets` branch. Futures, indices, macro and
// tech names come from src/market-symbols.json. Quotes include the overnight
// session because the chart request asks for pre- and post-market prints.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const outPath = flag(args, "--out") || resolve(root, "markets.json");
const previousPath = flag(args, "--previous");

const symbols = marketSymbols();
if (symbols.length === 0) {
  console.error("No market symbols");
  process.exit(1);
}

const quotes = {};
let misses = 0;
await mapPool(symbols, 4, async (symbol) => {
  const quote = await fetchMarketQuote(symbol);
  if (!quote) {
    misses += 1;
    console.error(`miss ${symbol}`);
    return;
  }
  quotes[symbol] = quote;
  console.error(`${symbol} ${quote.price} ${quote.marketState}`);
});

if (Object.keys(quotes).length === 0) {
  console.error("No market quotes fetched");
  process.exit(1);
}

const next = { updatedAt: new Date().toISOString(), quotes };
const previous = readPrevious(previousPath);
if (previous && JSON.stringify(previous.quotes) === JSON.stringify(quotes)) {
  console.error(`unchanged ${Object.keys(quotes).length}/${symbols.length} miss ${misses}`);
  console.log("unchanged");
  process.exit(0);
}

writeFileSync(outPath, JSON.stringify(next) + "\n");
console.error(`wrote ${outPath} ${Object.keys(quotes).length}/${symbols.length} miss ${misses}`);
console.log("changed");

function flag(argv, name) {
  const i = argv.indexOf(name);
  return i >= 0 ? argv[i + 1] : "";
}

function marketSymbols() {
  const groups = JSON.parse(readFileSync(resolve(root, "src/market-symbols.json"), "utf8"));
  return [...groups.futures, ...groups.indices, ...groups.macro, ...groups.tech].map((row) => row.symbol);
}

async function mapPool(items, limit, fn) {
  let cursor = 0;
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (cursor < items.length) {
      const index = cursor;
      cursor += 1;
      await fn(items[index]);
    }
  }));
}

async function fetchMarketQuote(symbol) {
  const urls = [
    `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?interval=5m&range=1d&includePrePost=true`,
    `https://query2.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?interval=5m&range=1d&includePrePost=true`,
  ];
  for (const url of urls) {
    const quote = fromChart(await getJson(url));
    if (quote) return quote;
  }
  return null;
}

function fromChart(body) {
  const result = body?.chart?.result?.[0];
  const meta = result?.meta;
  if (!meta) return null;
  const closes = (result.indicators?.quote?.[0]?.close || []).filter((n) => typeof n === "number" && n > 0);
  const state = marketState(meta);
  let price = closes.length ? closes[closes.length - 1] : null;
  if (!(price > 0)) price = meta.regularMarketPrice;
  const prevClose = meta.previousClose ?? meta.chartPreviousClose;
  if (!(price > 0) || !(prevClose > 0)) return null;
  const ext = (state === "PRE" || state === "POST") && closes.length ? closes[closes.length - 1] : null;
  return { price: round(price), prevClose: round(prevClose), marketState: state, ext: ext ? round(ext) : null, spark: sparkline(closes, 32) };
}

function marketState(meta) {
  const raw = String(meta.marketState || "").toUpperCase();
  if (raw.includes("REGULAR")) return "REGULAR";
  if (raw.startsWith("PRE")) return "PRE";
  if (raw.startsWith("POST")) return "POST";
  if (raw === "CLOSED") return "CLOSED";
  const now = Math.floor(Date.now() / 1000);
  const period = meta.currentTradingPeriod;
  if (period?.regular && now >= period.regular.start && now < period.regular.end) return "REGULAR";
  if (period?.pre && now >= period.pre.start && now < period.pre.end) return "PRE";
  if (period?.post && now >= period.post.start && now < period.post.end) return "POST";
  return "CLOSED";
}

function sparkline(values, n) {
  if (values.length < 2) return [];
  if (values.length <= n) return values.map(round);
  const out = [];
  for (let i = 0; i < n; i++) out.push(round(values[Math.round((i * (values.length - 1)) / (n - 1))]));
  return out;
}

function round(n) {
  return Math.round(n * 10000) / 10000;
}

function readPrevious(path) {
  if (!path) return null;
  try {
    const data = JSON.parse(readFileSync(path, "utf8"));
    if (!data || typeof data.quotes !== "object") return null;
    return data;
  } catch {
    return null;
  }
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
