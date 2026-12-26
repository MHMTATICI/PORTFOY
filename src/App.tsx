import { useRef } from "react";
import { TopNav } from "./nav";
import { useState, useMemo, useEffect, useGrokTheme } from "./grok-canvas-shim";
import type { ChangeEvent, CSSProperties, ReactNode } from "./grok-canvas-shim";
import type { PointerEvent as ReactPointerEvent } from "react";

type Tx = { id: number; date: string; type: "AL" | "SAT" | "YATIRMA" | "CEKME" | "DUZELT" | "TEMETTU" | "BOLME"; ticker: string; qty: number; price: number; amount: number; pocket: string; opening?: boolean; note?: string; realized?: number };

const C = { bg: "#070b16", card: "#0e1527", card2: "#121b31", border: "#1f2a44", text: "#e6ebf5", sub: "#8a96b0", green: "#22c55e", red: "#ef4444", amber: "#f59e0b", blue: "#3b82f6", greenBg: "#0f2a1c", amberBg: "#2a210b", redBg: "#2a1111", blueBg: "#0f1d3a" };

const NAMES: Record<string, string> = { NVDA: "NVIDIA", MU: "Micron", NBIS: "Nebius", SPCX: "SpaceX", BE: "Bloom Energy", META: "Meta", CBRS: "Cerebras", RKLB: "Rocket Lab", CRDO: "Credo", CLS: "Celestica", ARKK: "ARK Innovation", VGIT: "Vanguard Orta Vade Hazine", TLT: "iShares 20+ Yıl Hazine", BSV: "Vanguard Kısa Vade Tahvil", GLD: "SPDR Gold", FTGC: "First Trust Emtia", SPMO: "S&P 500 Momentum", QQQ: "Invesco QQQ", VOO: "Vanguard S&P 500", ALAB: "Astera Labs", AMZN: "Amazon", AVGO: "Broadcom", ETON: "Eton Pharmaceuticals", MSFT: "Microsoft", QCOM: "Qualcomm", SNDK: "SanDisk", TEM: "Tempus AI", WULF: "TeraWulf", WVE: "WAVE Life Sciences", AMD: "AMD", ANT: "Anthropic", MRVL: "Marvell", SPOT: "Spotify", STAA: "Staar Surgical", SEZL: "Sezzle", NVDL: "NVDL 2x NVIDIA", GOOG: "Alphabet", HOOD: "Robinhood", INTC: "Intel", IBIT: "iShares Bitcoin", SOLZ: "Solana ETF", ASMG: "2x Long ASML", PLTR: "Palantir", IBM: "IBM", ANET: "Arista Networks", RKT: "Rocket Companies", TOL: "Toll Brothers" };

// Platformda 28 Eki 08:32 TSİ görünen fiyat ve günlük %
const PX0: Record<string, [number, number]> = { ARKK: [84.78, 3.59], BSV: [76.78, 0.03], CBRS: [119.31, 10.10], CLS: [276.07, 11.93], FTGC: [30.44, -0.49], GLD: [372.28, 1.21], META: [620.19, -1.64], MU: [928.76, 2.77], NVDA: [217.94, 0.90], QQQ: [721.25, 1.27], RKLB: [58.31, 8.34], SPCX: [148.58, 1.14], SPMO: [142.58, 1.44], VGIT: [57.38, -0.02], VOO: [707.52, 0.58], BE: [218.50, 7.15], AMZN: [260.4, 0], AVGO: [324.55, 0], ETON: [57.04, 0], QCOM: [155.1071, 0], SNDK: [145.335, 0], TEM: [83.03, 0], WVE: [3.291, 0], AMD: [436.05, 0], ANT: [86.2287, 0], MRVL: [155.55, 0], SPOT: [616.5, 0], STAA: [26.905, 0], GOOG: [282.7, 0], HOOD: [68.095, 0], INTC: [54.34, 0], IBIT: [34.58, 0], ASMG: [24.5909, 0], PLTR: [206.396, 0], IBM: [286.05, 0], ANET: [236.05, 0], RKT: [15.831, 0], TOL: [131.775, 0] };
type StageInfo = { stage: string; estimated?: boolean; weeks?: number };

const RAW: [string, string, number, number][] = [
  ["2026-10-19","VGIT",3,57.72],["2026-10-19","SPMO",2,144.64],["2026-10-19","GLD",1,382.10],["2026-10-19","ARKK",3,83.85],["2026-10-19","TLT",3,80.36],["2026-10-19","BSV",3,77.2667],["2026-10-19","QQQ",2,724.45],["2026-10-19","VOO",3,708.6867],["2026-10-19","FTGC",16,31.2013],["2026-10-19","SOLZ",11,10.5373],
  ["2026-10-20","MU",1,914.31],["2026-10-20","NVDA",4,217.335],["2026-10-20","CBRS",7,122.51],
  ["2026-10-21","SPCX",3,161.55],["2026-10-21","NVDA",1,223.80],["2026-10-21","NBIS",4,172.475],
  ["2026-10-22","NVDA",2,212.44],["2026-10-22","IBIT",10,46.156],["2026-10-22","MU",2,863.18],["2026-10-22","META",1,642.90],["2026-10-22","SPCX",2,145.90],
  ["2026-10-23","RKLB",10,51.61],["2026-10-23","CRDO",4,152.825],["2026-10-23","NVDA",4,213.325],["2026-10-23","NBIS",6,160.7717],["2026-10-23","IBIT",8,46.3925],["2026-10-23","BE",4,193.525],["2026-10-23","BE",4,203.545],
  ["2026-10-27","MU",1,932.65],["2026-10-27","TLT",2,82.65],["2026-10-27","META",1,625.60],["2026-10-27","CLS",4,274.6325],["2026-10-27","VGIT",3,58.07],["2026-10-27","NVDA",3,218.72],["2026-10-27","GLD",2,372.90],["2026-10-27","FTGC",16,30.54],["2026-10-27","ARKK",3,85.34],["2026-10-27","VOO",3,708.7733],["2026-10-27","SPMO",2,143.63],["2026-10-27","BSV",3,77.46],["2026-10-27","QQQ",1,722.50],
  ["2026-10-28","BE",5,228.628],["2026-10-28","NVDA",4,216.525],["2026-10-28","MU",1,984.17],
  ["2026-10-29","MU",1,944.27],["2026-10-29","BE",2,226.35],["2026-10-29","NVDA",4,214.025],["2026-10-29","CBRS",5,118.57],
  ["2026-10-30","AVGO",2,324.55],["2026-10-30","SNDK",1,1162.68],["2026-10-30","QQQ",1,698.7],["2026-10-30","CRDO",4,151.525],["2026-10-30","CBRS",6,106.75],["2026-10-30","CLS",3,267.2],["2026-10-30","NVDA",5,206.476],["2026-10-30","VOO",2,699.91],["2026-10-30","ARKK",3,82.1],["2026-10-30","BE",5,207.478],["2026-10-30","SPCX",4,138.275],["2026-10-30","SOLZ",11,9.4573],
  ["2026-11-03","MU",2,855.475],["2026-11-03","CBRS",5,100.02],
  ["2026-11-05","QCOM",7,155.1071],["2026-11-05","NVDA",3,185.74],["2026-11-05","BE",5,165.02],["2026-11-05","AMZN",5,260.4],["2026-11-05","NVDA",5,184.294],["2026-11-05","TEM",10,69.91],["2026-11-05","NBIS",5,123.15],["2026-11-05","MU",2,692.035],["2026-11-05","MSFT",1,542.06],
  ["2026-11-06","WVE",100,3.291],["2026-11-06","ETON",10,57.04],
  ["2026-11-09","RKLB",5,58.82],["2026-11-09","ALAB",3,215.32],["2026-11-09","NVDA",5,178.22],["2026-11-09","TEM",5,83.03],["2026-11-09","WULF",50,12.052],
  ["2026-11-11","TLT",11,80.8764],["2026-11-11","RKLB",10,65.21],["2026-11-11","SPCX",4,144.025],["2026-11-11","ETON",5,69.42],["2026-11-11","AVGO",3,351.11],
  ["2026-11-12","AMZN",2,270.35],["2026-11-12","SEZL",4,155.925],["2026-11-12","NVDA",6,165.3817],["2026-11-12","STAA",20,26.905],["2026-11-12","NVDL",50,18.3624],["2026-11-12","MU",1,788.1],["2026-11-12","SPCX",3,143.9],["2026-11-12","NBIS",4,127.725],
  ["2026-11-13","SPOT",1,616.5],["2026-11-13","MRVL",5,155.55],["2026-11-13","SPCX",3,140.8],["2026-11-13","AMD",2,534.495],["2026-11-13","AVGO",2,347.35],["2026-11-13","SPCX",3,140.71],
  ["2026-11-18","NVDA",5,152.1],
  ["2026-11-19","AMZN",2,269.66],["2026-11-19","NBIS",5,98.42],["2026-11-19","AMD",2,486.12],["2026-11-19","AVGO",2,359.38],["2026-11-19","TLT",6,80.43],["2026-11-19","SPCX",5,142.72],
  ["2026-11-20","MU",1,612.1],["2026-11-20","ANT",15,86.2287],["2026-11-20","MU",2,621.435],["2026-11-20","SPCX",4,128.525],["2026-11-20","AMD",2,436.05],
  ["2026-11-23","ANT",5,87.91],["2026-11-23","GOOG",3,282.7],
  ["2026-11-24","INTC",10,54.34],
  ["2026-11-25","ANT",5,79.62],
  ["2026-11-27","HOOD",4,68.095],["2026-11-27","ANT",6,92.03],
  ["2026-11-30","ANT",4,101.815],
  ["2026-12-01","GOOG",1,297.1],["2026-12-01","IBIT",15,34.58],["2026-12-01","ANT",4,107.905],["2026-12-01","INTC",5,61.31],
  ["2026-12-02","SNDK",3,91.06],["2026-12-02","CRDO",2,109.57],["2026-12-02","GOOG",2,290.35],
  ["2026-12-03","WVE",100,3.571],["2026-12-03","INTC",10,63.56],["2026-12-03","ANT",4,118.305],["2026-12-03","WVE",110,3.5591],["2026-12-03","SNDK",4,102.295],
  ["2026-12-04","GOOG",2,282.75],["2026-12-04","ANT",4,122.595],
  ["2026-12-07","SPCX",3,130.04],["2026-12-07","ANT",2,118.05],["2026-12-07","ASMG",11,24.5909],
  ["2026-12-08","SNDK",4,89.265],
  ["2026-12-09","IBIT",20,28.754],
  ["2026-12-11","NVDA",7,128.56],
  ["2026-12-18","CBRS",4,143.875],["2026-12-18","NVDA",4,140.525],
  ["2026-12-22","PLTR",5,206.396],
  ["2026-12-24","IBIT",20,28.225],["2026-12-24","HOOD",6,76.73],["2026-12-24","IBM",2,286.05],["2026-12-24","ANET",2,236.05],["2026-12-24","RKT",40,15.831],["2026-12-24","TOL",4,131.775],
];
// date, ticker, qty, booked sale price (proceeds ÷ qty), ENBD realized P/L against average cost.
// The 20 Nov SNDK 1→8 split is a corporate action in SPLITS, not a sale, and has no realized P/L.
const SELLS: [string, string, number, number, number][] = [
  ["2026-11-05","IBIT",18,43.0722,-57.4],["2026-11-06","SOLZ",22,8.7582,-27.26],["2026-11-09","BE",8,193.9062,-63.67],
  ["2026-11-11","CLS",3,236.7933,-103.96],["2026-11-11","CBRS",11,96.7727,-174.68],["2026-11-11","MU",5,770.548,-445.65],["2026-11-11","NVDA",20,173.594,-604.04],["2026-11-11","BE",5,213.5,58.18],
  ["2026-11-12","ETON",5,65.146,19.9],
  ["2026-11-13","WULF",50,12.5176,23.28],
  ["2026-11-18","NVDL",50,15.4386,-146.19],
  ["2026-11-23","AMD",2,455.395,-60.32],["2026-11-23","CBRS",6,96.8167,-95.02],["2026-11-23","MU",2,703.775,-135],["2026-11-23","BE",5,167.826,-170.19],
  ["2026-12-01","MSFT",1,479.39,-62.67],
  ["2026-12-03","IBIT",15,29.6493,-73.96],
  ["2026-12-11","SEZL",4,151.94,-15.94],
  ["2026-12-17","TLT",22,80.5264,-7.02],["2026-12-17","VOO",4,657.9825,-194.17],["2026-12-17","QQQ",2,663.565,-107.92],
  ["2026-12-18","SPCX",5,151.436,51.34],["2026-12-18","MU",2,801.335,60.12],
  ["2026-12-22","NBIS",24,93.3117,-1033.80],["2026-12-22","CRDO",10,93.282,-503.72],
  ["2026-12-24","ANT",5,160.42,320.28],["2026-12-24","ALAB",3,209.4633,-17.57],["2026-12-24","NVDA",4,142.21,-125.52],
];
// ratio: 1 share becomes N. Total cost is unchanged, so the average is divided by N.
const SPLITS: [string, string, number][] = [["2026-11-20","SNDK",8]];
function initial(): Tx[] {
  const t: Tx[] = [
    { id: 1, date: "2026-10-19", type: "YATIRMA", ticker: "", qty: 0, price: 0, amount: 10000, pocket: "" },
    { id: 2, date: "2026-10-22", type: "YATIRMA", ticker: "", qty: 0, price: 0, amount: 10000, pocket: "" },
    { id: 3, date: "2026-10-22", type: "TEMETTU", ticker: "SOLZ", qty: 0, price: 0, amount: 0.16, pocket: "", note: "SOLZ temettü" },
    { id: 4, date: "2026-10-27", type: "YATIRMA", ticker: "", qty: 0, price: 0, amount: 10000, pocket: "" },
    { id: 5, date: "2026-10-28", type: "YATIRMA", ticker: "", qty: 0, price: 0, amount: 5000, pocket: "" },
    { id: 6, date: "2026-10-30", type: "YATIRMA", ticker: "", qty: 0, price: 0, amount: 10000, pocket: "" },
    { id: 7, date: "2026-11-04", type: "TEMETTU", ticker: "BSV", qty: 0, price: 0, amount: 1.15, pocket: "", note: "BSV temettü" },
    { id: 8, date: "2026-11-04", type: "TEMETTU", ticker: "VGIT", qty: 0, price: 0, amount: 0.83, pocket: "", note: "VGIT temettü" },
    { id: 9, date: "2026-11-05", type: "YATIRMA", ticker: "", qty: 0, price: 0, amount: 10000, pocket: "" },
    { id: 10, date: "2026-11-05", type: "TEMETTU", ticker: "TLT", qty: 0, price: 0, amount: 1.72, pocket: "", note: "TLT faiz" },
    { id: 11, date: "2026-11-19", type: "YATIRMA", ticker: "", qty: 0, price: 0, amount: 5000, pocket: "" },
    { id: 12, date: "2026-11-20", type: "YATIRMA", ticker: "", qty: 0, price: 0, amount: 5000, pocket: "" },
    { id: 13, date: "2026-12-03", type: "YATIRMA", ticker: "", qty: 0, price: 0, amount: 5000, pocket: "" },
    { id: 14, date: "2026-12-10", type: "DUZELT", ticker: "", qty: 0, price: 0, amount: 9.78, pocket: "", note: "Ekstre nakit farkı" },
    { id: 15, date: "2026-12-14", type: "TEMETTU", ticker: "GOOG", qty: 0, price: 0, amount: 1.23, pocket: "", note: "GOOG temettü" },
    { id: 16, date: "2026-12-17", type: "TEMETTU", ticker: "QCOM", qty: 0, price: 0, amount: 4.51, pocket: "", note: "QCOM temettü" },
    { id: 17, date: "2026-12-21", type: "TEMETTU", ticker: "VGIT", qty: 0, price: 0, amount: 0.85, pocket: "", note: "VGIT temettü" },
    { id: 18, date: "2026-12-21", type: "TEMETTU", ticker: "BSV", qty: 0, price: 0, amount: 1.18, pocket: "", note: "BSV temettü" },
    { id: 19, date: "2026-12-22", type: "TEMETTU", ticker: "FTGC", qty: 0, price: 0, amount: 150.41, pocket: "", note: "FTGC temettü" },
    { id: 20, date: "2026-12-22", type: "TEMETTU", ticker: "META", qty: 0, price: 0, amount: 0.73, pocket: "", note: "META temettü" },
    { id: 21, date: "2026-12-23", type: "TEMETTU", ticker: "VOO", qty: 0, price: 0, amount: 5.73, pocket: "", note: "VOO temettü" },
    { id: 22, date: "2026-12-23", type: "TEMETTU", ticker: "NVDA", qty: 0, price: 0, amount: 5.42, pocket: "", note: "NVDA temettü" },
  ];
  RAW.forEach((r, i) => t.push({ id: 100 + i, date: r[0], type: "AL", ticker: r[1], qty: r[2], price: r[3], amount: r[2] * r[3], pocket: "P1 Yatırım" }));
  SELLS.forEach((r, i) => t.push({ id: 500 + i, date: r[0], type: "SAT", ticker: r[1], qty: r[2], price: r[3], amount: r[2] * r[3], pocket: "P1 Yatırım", realized: r[4] }));
  SPLITS.forEach((r, i) => t.push({ id: 800 + i, date: r[0], type: "BOLME", ticker: r[1], qty: r[2], price: 0, amount: 0, pocket: "", note: "1→" + r[2] }));
  return t;
}
const KEY = "alanim-v12";
function load<T>(k: string, d: T): T { try { const s = window.localStorage.getItem(k); return s ? (JSON.parse(s) as T) : d; } catch { return d; } }
function save(k: string, v: unknown) { try { window.localStorage.setItem(k, JSON.stringify(v)); } catch { /* yok */ } }

const usd = (n: number, d = 2) => (n < 0 ? "-$" : "$") + Math.abs(n).toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
const sgn = (n: number, d = 2) => (n >= 0 ? "+" : "") + usd(n, d);
const pct = (n: number) => (n >= 0 ? "+" : "") + n.toFixed(2) + "%";
const col = (n: number) => (n >= 0 ? C.green : C.red);
const TODAY = "2026-12-26";
const FEED_URL = "https://raw.githubusercontent.com/MHMTATICI/PORTFOY/data/prices.json";
const MONTHS = ["", "Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];
type Feed = { updatedAt: string; marketState: string; quotes: Record<string, { price: number; prevClose: number }>; stages?: Record<string, StageInfo>; stagesUpdatedAt?: string };
type Pt = { date: string; invested: number; value: number };

function shiftISO(iso: string, days: number, months: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1 + months, d + days));
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, "0")}-${String(dt.getUTCDate()).padStart(2, "0")}`;
}
function rangeStart(period: string, asOf: string): string | null {
  if (period === "YTD") return `${asOf.slice(0, 4)}-01-01`;
  if (period === "MTD") return `${asOf.slice(0, 7)}-01`;
  if (period === "1H") return shiftISO(asOf, -7, 0);
  if (period === "1A") return shiftISO(asOf, 0, -1);
  if (period === "3A") return shiftISO(asOf, 0, -3);
  return null;
}
function niceStep(span: number): number {
  const raw = span / 3;
  const pow = 10 ** Math.floor(Math.log10(Math.max(raw, 1)));
  const err = raw / pow;
  const nice = err >= 7.5 ? 10 : err >= 3.5 ? 5 : err >= 1.5 ? 2 : 1;
  return nice * pow;
}
function axisDates(pts: { date: string; x: number }[], widthPx: number): { date: string; x: number }[] {
  if (pts.length === 0) return [];
  if (pts.length === 1) return [pts[0]];
  const slots = widthPx < 480 ? 3 : widthPx < 760 ? 4 : 6;
  const n = Math.min(slots, pts.length);
  const picked: { date: string; x: number }[] = [];
  for (let i = 0; i < n; i++) {
    const p = pts[Math.round((i * (pts.length - 1)) / (n - 1))];
    if (!picked.some((q) => q.date === p.date)) picked.push(p);
  }
  const minDx = 62 / (Math.max(widthPx, 1) / 1200);
  const kept = [picked[0]];
  for (let i = 1; i < picked.length - 1; i++) {
    if (picked[i].x - kept[kept.length - 1].x >= minDx) kept.push(picked[i]);
  }
  const last = picked[picked.length - 1];
  if (kept[kept.length - 1].date === last.date) return kept;
  if (last.x - kept[kept.length - 1].x < minDx && kept.length > 1) kept.pop();
  kept.push(last);
  return kept;
}
function axisMoney(v: number): string {
  const sign = v < 0 ? "-" : "";
  const a = Math.abs(v);
  if (a >= 1000) {
    const k = a / 1000;
    const text = k >= 100 || Math.abs(k - Math.round(k)) < 0.05 ? String(Math.round(k)) : k.toFixed(1);
    return `${sign}$${text}K`;
  }
  return `${sign}$${Math.round(a)}`;
}

function dubaiStamp(iso: string): { hm: string; label: string } | null {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Dubai", day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(d);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  const hm = `${get("hour")}:${get("minute")}`;
  return { hm, label: `${Number(get("day"))} ${MONTHS[Number(get("month"))]} ${hm}` };
}

const sans = "'Geist Variable', ui-sans-serif, system-ui, sans-serif";
const card: CSSProperties = { background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: 16 };
const lbl: CSSProperties = { fontSize: 11, letterSpacing: "0.08em", color: C.sub, textTransform: "uppercase", fontWeight: 600 };
const inp: CSSProperties = { background: C.card2, color: C.text, border: `1px solid ${C.border}`, borderRadius: 8, padding: "7px 9px", fontSize: 14, width: "100%", boxSizing: "border-box", fontFamily: sans };
const pill = (fg: string, bg: string): CSSProperties => ({ display: "inline-block", padding: "2px 8px", borderRadius: 999, background: bg, color: fg, fontSize: 11, fontWeight: 600 });
const btn = (fg: string, bg: string, solid = false): CSSProperties => ({ background: solid ? fg : bg, color: solid ? "#06120a" : fg, border: `1px solid ${fg}55`, borderRadius: 10, padding: "9px 14px", fontWeight: 600, fontSize: 14, cursor: "pointer", fontFamily: sans });
const fig: CSSProperties = { fontFamily: sans, fontVariantNumeric: "tabular-nums" };
const stageCol = (s: string) => (s === "2" ? [C.green, C.greenBg] : s === "3" ? [C.amber, C.amberBg] : s === "4" ? [C.red, C.redBg] : [C.sub, C.card2]);

type SortK = "tk" | "st" | "lot" | "avg" | "px" | "val" | "dpl" | "dpp" | "plp" | "pl";
const HOLD_COLS: { k: SortK; label: string; left?: boolean; def: number; min: number }[] = [
  { k: "tk", label: "Hisse", left: true, def: 176, min: 112 },
  { k: "dpp", label: "Gün kapanışı %", def: 124, min: 92 },
  { k: "plp", label: "Toplam %", def: 96, min: 78 },
  { k: "dpl", label: "Gün kapanışı K/Z $", def: 152, min: 118 },
  { k: "pl", label: "Toplam K/Z $", def: 128, min: 104 },
  { k: "lot", label: "Lot", def: 64, min: 52 },
  { k: "avg", label: "Ort. Maliyet", def: 112, min: 92 },
  { k: "px", label: "Bugünkü Fiyat", def: 124, min: 104 },
  { k: "val", label: "Poz. Değeri", def: 112, min: 96 },
];
const COL_KEY = "alanim-holdings-cols";
function defaultCols() { return HOLD_COLS.map((c) => c.def); }
function loadCols(): number[] {
  try {
    const raw = JSON.parse(window.localStorage.getItem(COL_KEY) || "null") as unknown;
    if (Array.isArray(raw) && raw.length === HOLD_COLS.length && raw.every((n) => typeof n === "number" && Number.isFinite(n))) {
      return raw.map((n, i) => Math.max(HOLD_COLS[i].min, Math.round(n)));
    }
  } catch { /* varsayılan */ }
  return defaultCols();
}

export default function App() {
  useGrokTheme();
  const [txs, setTxs] = useState<Tx[]>(() => load<Tx[]>(KEY + "-tx", initial()));
  const [px, setPx] = useState<Record<string, [number, number]>>(() => load(KEY + "-px", PX0));
  const [manual, setManual] = useState<string[]>(() => load(KEY + "-ov", [] as string[]));
  const manualRef = useRef<Set<string>>(new Set());
  manualRef.current = new Set(manual);
  const [feed, setFeed] = useState<Feed | null>(null);
  const [stage, setStage] = useState<Record<string, string>>(() => { try { window.localStorage.removeItem(KEY + "-st"); } catch { /* yok */ } return load(KEY + "-sto", {} as Record<string, string>); });
  const [autoStage, setAutoStage] = useState<Record<string, StageInfo>>({});
  const [sort, setSort] = useState<[SortK, number]>(["val", -1]);
  const [colW, setColW] = useState<number[]>(loadCols);
  const [dragCol, setDragCol] = useState<number | null>(null);
  const [hoverCol, setHoverCol] = useState<number | null>(null);
  const colDrag = useRef<{ i: number; x: number; w: number } | null>(null);
  const [panel, setPanel] = useState<"" | "islem" | "nakit" | "liste" | "sim">("");
  const [period, setPeriod] = useState("All");
  const chartBox = useRef<HTMLDivElement>(null);
  const [chartW, setChartW] = useState(720);
  const [showTx, setShowTx] = useState(true);
  const [showF, setShowF] = useState(false);
  // İşlem formu
  const [side, setSide] = useState<"AL" | "SAT">("AL");
  const [fTk, setFTk] = useState(""); const [fPocket, setFPocket] = useState("P1 Yatırım"); const [fOpen, setFOpen] = useState(false);
  const [fQty, setFQty] = useState(""); const [fPx, setFPx] = useState(""); const [fDate, setFDate] = useState(TODAY); const [fWhy, setFWhy] = useState("");
  const [editId, setEditId] = useState<number | null>(null);
  // Nakit formu
  const [cType, setCType] = useState<"YATIRMA" | "CEKME" | "DUZELT">("YATIRMA"); const [cAmt, setCAmt] = useState(""); const [cDate, setCDate] = useState(TODAY); const [cNote, setCNote] = useState("");
  const [msg, setMsg] = useState("");
  // Simülatör
  const [simTk, setSimTk] = useState("NVDA"); const [simPct, setSimPct] = useState("-10");
  // Karar günlüğü
  const [journal, setJournal] = useState<{ tk: string; k: string; note: string; d: string }[]>(() => load(KEY + "-j", [] as { tk: string; k: string; note: string; d: string }[]));
  const [jTk, setJTk] = useState(""); const [jK, setJK] = useState("Aldım"); const [jNote, setJNote] = useState("");

  useEffect(() => { document.title = "Alanım — Portföy Takip"; }, []);
  useEffect(() => {
    const el = chartBox.current;
    if (!el) return;
    const apply = () => setChartW(el.clientWidth);
    apply();
    const ro = new ResizeObserver(apply);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  useEffect(() => { save(KEY + "-tx", txs); save(KEY + "-px", px); save(KEY + "-sto", stage); save(KEY + "-j", journal); save(KEY + "-ov", manual); }, [txs, px, stage, journal, manual]);

  useEffect(() => {
    let stop = false;
    const pull = async () => {
      try {
        const res = await fetch(`${FEED_URL}?t=${Date.now()}`);
        if (!res.ok) return;
        const data = (await res.json()) as Feed;
        if (stop || !data?.quotes) return;
        setFeed(data);
        if (data.stages) setAutoStage(data.stages);
        setPx((cur) => {
          let changed = false;
          const next = { ...cur };
          for (const [tk, q] of Object.entries(data.quotes)) {
            if (manualRef.current.has(tk) || !(q.price > 0) || !(q.prevClose > 0)) continue;
            const dp = (q.price / q.prevClose - 1) * 100;
            const prev = cur[tk];
            if (prev && Math.abs(prev[0] - q.price) < 1e-6 && Math.abs(prev[1] - dp) < 1e-4) continue;
            next[tk] = [q.price, dp];
            changed = true;
          }
          return changed ? next : cur;
        });
      } catch { /* gömülü fiyatlar kalır */ }
    };
    pull();
    const id = window.setInterval(pull, 60_000);
    return () => { stop = true; window.clearInterval(id); };
  }, [manual]);

  const m = useMemo(() => {
    let cash = 0, deposits = 0, divs = 0;
    const pos: Record<string, { qty: number; cost: number; bq: number; bc: number }> = {};
    const flows: { date: string; amt: number }[] = [];
    [...txs].sort((a, b) => a.date.localeCompare(b.date) || a.id - b.id).forEach((t) => {
      if (t.type === "YATIRMA") { cash += t.amount; deposits += t.amount; flows.push({ date: t.date, amt: t.amount }); }
      else if (t.type === "CEKME") { cash -= t.amount; deposits -= t.amount; flows.push({ date: t.date, amt: -t.amount }); }
      else if (t.type === "DUZELT" || t.type === "TEMETTU") { cash += t.amount; if (t.type === "TEMETTU") divs += t.amount; flows.push({ date: t.date, amt: t.amount }); }
      else if (t.type === "BOLME") { const p = pos[t.ticker]; if (p && t.qty > 0) { p.qty *= t.qty; p.bq *= t.qty; } }
      else {
        const p = pos[t.ticker] || (pos[t.ticker] = { qty: 0, cost: 0, bq: 0, bc: 0 });
        if (t.type === "AL") { p.qty += t.qty; p.cost += t.amount; p.bq += t.qty; p.bc += t.amount; if (!t.opening) cash -= t.amount; }
        else { const avg = p.qty ? p.cost / p.qty : 0; p.cost -= avg * t.qty; p.qty -= t.qty; cash += t.amount; }
      }
    });
    const rows = Object.entries(pos).filter(([, p]) => p.qty > 1e-9).map(([tk, p]) => {
      const [price, dp] = px[tk] ?? [p.bc / p.bq, 0];
      const prev = price / (1 + dp / 100);
      const avg = p.qty ? p.cost / p.qty : 0;
      const val = p.qty * price, inv = avg * p.qty;
      const manualStage = stage[tk];
      const auto = autoStage[tk];
      const st = manualStage || auto?.stage || "—";
      return { tk, st, manualStage: !!manualStage, estimated: !manualStage && !!auto?.estimated, lot: p.qty, avg, px: price, val, dpl: p.qty * (price - prev), dpp: dp, pl: val - inv, plp: inv ? ((val - inv) / inv) * 100 : 0, inv, placeholder: !px[tk] };
    });
    const stocks = rows.reduce((s, r) => s + r.val, 0);
    const total = stocks + cash;
    const today = rows.reduce((s, r) => s + r.dpl, 0);
    const yday = total - today;
    const inflow = (from: string) => flows.filter((f) => f.date >= from).reduce((s, f) => s + f.amt, 0);
    const posIn = (from: string) => flows.filter((f) => f.date >= from && f.amt > 0).reduce((s, f) => s + f.amt, 0);
    return { cash, deposits, divs, rows, stocks, total, today, yday, inflow, posIn, inv: rows.reduce((s, r) => s + r.inv, 0) };
  }, [txs, px, stage, autoStage]);

  const allFix = { pl: m.total - m.deposits, pc: m.deposits > 0 ? ((m.total - m.deposits) / m.deposits) * 100 : 0, inflow: m.deposits };

  const sales = useMemo(() => {
    const pos: Record<string, { qty: number; cost: number }> = {};
    const rows: { id: number; date: string; tk: string; qty: number; px: number; avg: number; proceeds: number; pl: number; pc: number }[] = [];
    [...txs].sort((a, b) => a.date.localeCompare(b.date) || a.id - b.id).forEach((t) => {
      if (t.type === "BOLME") {
        const p = pos[t.ticker];
        if (p && t.qty > 0) p.qty *= t.qty;
      } else if (t.type === "AL" || t.type === "SAT") {
        const p = pos[t.ticker] || (pos[t.ticker] = { qty: 0, cost: 0 });
        if (t.type === "AL") { p.qty += t.qty; p.cost += t.amount; }
        else {
          const avg = p.qty ? p.cost / p.qty : 0;
          const proceeds = t.amount;
          const pl = typeof t.realized === "number" ? t.realized : proceeds - avg * t.qty;
          const basis = proceeds - pl;
          rows.push({ id: t.id, date: t.date, tk: t.ticker, qty: t.qty, px: t.price, avg: t.qty ? basis / t.qty : avg, proceeds, pl, pc: basis ? (pl / basis) * 100 : 0 });
          p.cost -= avg * t.qty;
          p.qty -= t.qty;
        }
      }
    });
    rows.sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
    const by = new Map<string, { tk: string; n: number; qty: number; proceeds: number; pl: number }>();
    for (const r of rows) {
      const g = by.get(r.tk) ?? { tk: r.tk, n: 0, qty: 0, proceeds: 0, pl: 0 };
      g.n += 1; g.qty += r.qty; g.proceeds += r.proceeds; g.pl += r.pl;
      by.set(r.tk, g);
    }
    return {
      rows,
      total: rows.reduce((s, r) => s + r.pl, 0),
      wins: rows.filter((r) => r.pl > 0).length,
      losses: rows.filter((r) => r.pl < 0).length,
      symbols: [...by.values()].sort((a, b) => a.pl - b.pl),
    };
  }, [txs]);

  const sorted = [...m.rows].sort((a, b) => { const k = sort[0]; const av = a[k], bv = b[k]; return (typeof av === "string" ? String(av).localeCompare(String(bv)) : (av as number) - (bv as number)) * sort[1]; });
  const tot = { val: m.stocks, dpl: m.today, pl: m.stocks - m.inv, inv: m.inv };

  const resetForm = () => { setFTk(""); setFQty(""); setFPx(""); setFWhy(""); setFOpen(false); setEditId(null); setFDate(TODAY); };
  const saveTrade = () => {
    const tk = fTk.trim().toUpperCase(), q = parseFloat(fQty), p = parseFloat(fPx);
    if (!tk || !(q > 0) || !(p > 0)) { setMsg("Hisse, adet ve fiyat gerekli."); return; }
    const held = m.rows.find((r) => r.tk === tk)?.lot ?? 0;
    if (side === "SAT" && editId === null && q > held + 1e-9) { setMsg(`Elde ${held} lot ${tk} var.`); return; }
    const prev = editId !== null ? txs.find((x) => x.id === editId) : undefined;
    let realized: number | undefined;
    if (side === "SAT") {
      const kept = prev?.type === "SAT" && prev.ticker === tk && prev.qty === q && prev.price === p && typeof prev.realized === "number";
      const avg = m.rows.find((r) => r.tk === tk)?.avg ?? 0;
      realized = kept ? prev.realized : q * p - avg * q;
    }
    const t: Tx = { id: editId ?? Date.now(), date: fDate, type: side, ticker: tk, qty: q, price: p, amount: q * p, pocket: fPocket, opening: side === "AL" && fOpen, note: fWhy, realized };
    setTxs(editId !== null ? txs.map((x) => (x.id === editId ? t : x)) : [...txs, t]);
    if (!px[tk]) setPx({ ...px, [tk]: [p, 0] });
    setMsg(editId !== null ? "İşlem düzeltildi." : "İşlem eklendi."); resetForm(); setPanel("");
  };
  const saveCash = () => {
    const a = parseFloat(cAmt);
    if (isNaN(a) || (cType !== "DUZELT" && !(a > 0))) { setMsg("Tutar girin."); return; }
    const amount = cType === "DUZELT" ? a - m.cash : a; // düzelt: yeni bakiye girilir
    setTxs([...txs, { id: Date.now(), date: cDate, type: cType, ticker: "", qty: 0, price: 0, amount, pocket: "", note: cNote }]);
    setCAmt(""); setCNote(""); setMsg("Nakit işlemi kaydedildi."); setPanel("");
  };
  const editTx = (t: Tx) => { if (t.type !== "AL" && t.type !== "SAT") return; setSide(t.type); setFTk(t.ticker); setFQty(String(t.qty)); setFPx(String(t.price)); setFDate(t.date); setFPocket(t.pocket || "P1 Yatırım"); setFOpen(!!t.opening); setFWhy(t.note ?? ""); setEditId(t.id); setPanel("islem"); };

  const buyCount = txs.filter((t) => t.type === "AL" || t.type === "SAT").length;
  const typeLbl: Record<string, [string, string, string]> = { AL: ["ALIM", C.green, C.greenBg], SAT: ["SATIM", C.red, C.redBg], YATIRMA: ["YATIRMA", C.amber, C.amberBg], CEKME: ["ÇEKME", C.amber, C.amberBg], DUZELT: ["DÜZELTME", C.amber, C.amberBg], TEMETTU: ["TEMETTÜ", C.amber, C.amberBg], BOLME: ["BÖLÜNME", C.amber, C.amberBg] };
  const txSorted = [...txs].sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
  const fmtD = (d: string) => { const [, mo, da] = d.split("-"); return `${parseInt(da)} ${["", "Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"][parseInt(mo)]}`; };

  // Donut (alt portföy: P1 + nakit)
  const parts = [{ l: "P1 Yatırım", v: m.stocks, c: C.green }, { l: "P2 Moonshot", v: 0, c: C.blue }, { l: "P4 Trade", v: 0, c: "#a855f7" }, { l: "Nakit", v: m.cash, c: C.amber }];
  let acc = 0;
  const arcs = parts.filter((p) => p.v > 0).map((p) => { const a0 = (acc / m.total) * Math.PI * 2; acc += p.v; const a1 = (acc / m.total) * Math.PI * 2; const r = 70, cx = 90, cy = 90; const large = a1 - a0 > Math.PI ? 1 : 0; return { c: p.c, d: `M ${cx + r * Math.sin(a0)} ${cy - r * Math.cos(a0)} A ${r} ${r} 0 ${large} 1 ${cx + r * Math.sin(a1)} ${cy - r * Math.cos(a1)}` }; });

  const colsCustom = colW.some((w, i) => w !== HOLD_COLS[i].def);
  const saveCols = (next: number[]) => { setColW(next); save(COL_KEY, next); };
  const endColDrag = () => {
    if (!colDrag.current) return;
    colDrag.current = null;
    setDragCol(null);
    document.body.style.userSelect = "";
    document.body.style.cursor = "";
    setColW((cur) => { save(COL_KEY, cur); return cur; });
  };
  const th = (k: SortK, t: string, left = false) => {
    const i = HOLD_COLS.findIndex((c) => c.k === k);
    const lit = hoverCol === i || dragCol === i;
    return (
      <th key={k} onClick={() => setSort([k, sort[0] === k ? -sort[1] : -1])} style={{ ...lbl, position: "relative", padding: "10px 12px 10px 8px", textAlign: left ? "left" : "right", cursor: "pointer", borderBottom: `1px solid ${C.border}`, whiteSpace: "nowrap", overflow: "hidden" }}>
        {t}{sort[0] === k ? (sort[1] < 0 ? " ▼" : " ▲") : ""}
        <span
          role="separator"
          aria-orientation="vertical"
          aria-label={t + " sütun genişliği"}
          onPointerDown={(e: ReactPointerEvent<HTMLSpanElement>) => {
            e.preventDefault();
            e.stopPropagation();
            e.currentTarget.setPointerCapture(e.pointerId);
            colDrag.current = { i, x: e.clientX, w: colW[i] };
            setDragCol(i);
            document.body.style.userSelect = "none";
            document.body.style.cursor = "col-resize";
          }}
          onPointerMove={(e: ReactPointerEvent<HTMLSpanElement>) => {
            const drag = colDrag.current;
            if (!drag) return;
            const next = Math.max(HOLD_COLS[drag.i].min, Math.round(drag.w + (e.clientX - drag.x)));
            setColW((cur) => (cur[drag.i] === next ? cur : cur.map((w, idx) => (idx === drag.i ? next : w))));
          }}
          onPointerUp={endColDrag}
          onPointerCancel={endColDrag}
          onClick={(e) => e.stopPropagation()}
          onDoubleClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            saveCols(colW.map((w, idx) => (idx === i ? HOLD_COLS[i].def : w)));
          }}
          onPointerEnter={() => setHoverCol(i)}
          onPointerLeave={() => setHoverCol((cur) => (cur === i ? null : cur))}
          style={{ position: "absolute", top: 0, right: 0, width: 10, height: "100%", cursor: "col-resize", touchAction: "none", zIndex: 2 }}
        >
          <span style={{ position: "absolute", top: 8, bottom: 8, left: 4, width: 2, borderRadius: 2, background: lit ? C.blue : "transparent" }} />
        </span>
      </th>
    );
  };
  const td: CSSProperties = { padding: "9px 8px", textAlign: "right", borderBottom: `1px solid ${C.border}`, fontSize: 13, whiteSpace: "nowrap", overflow: "hidden" };

  const perfBox = (title: string, p: { pl: number; pc: number; inflow: number }, badge?: ReactNode, extra?: ReactNode) => (
    <div style={card}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}><span style={lbl}>{title}</span>{badge}</div>
      <div style={{ fontSize: 22, fontWeight: 700, color: col(p.pl), marginTop: 8, ...fig }}>{sgn(p.pl, 0)} <span style={{ fontSize: 15 }}>{pct(p.pc)}</span></div>
      {extra}
      <div style={{ fontSize: 12, color: C.sub, marginTop: 8 }}>ℹ yatırılan toplam para {usd(p.inflow, 0)} · kâr = güncel toplam − yatırılan</div>
    </div>
  );

  const chartPl = allFix;
  const ath = Math.max(m.deposits, m.total);
  const ledger = useMemo(() => {
    const ordered = [...txs].sort((a, b) => a.date.localeCompare(b.date) || a.id - b.id);
    const pos: Record<string, { qty: number; bq: number; bc: number }> = {};
    let cash = 0, deposits = 0;
    const mark = (date: string) => {
      let stocks = 0;
      for (const [tk, p] of Object.entries(pos)) {
        if (p.qty <= 1e-9) continue;
        const later = SPLITS.reduce((f, s) => (s[1] === tk && s[0] > date ? f * s[2] : f), 1);
        const mkt = px[tk]?.[0];
        const unit = mkt != null ? mkt * later : (p.bq ? p.bc / p.bq : 0);
        stocks += p.qty * unit;
      }
      return stocks + cash;
    };
    const points: Pt[] = [];
    let day = "";
    const snap = (date: string) => points.push({ date, invested: deposits, value: mark(date) });
    for (const t of ordered) {
      if (day && t.date !== day) snap(day);
      day = t.date;
      if (t.type === "YATIRMA") { cash += t.amount; deposits += t.amount; }
      else if (t.type === "CEKME") { cash -= t.amount; deposits -= t.amount; }
      else if (t.type === "DUZELT" || t.type === "TEMETTU") cash += t.amount;
      else if (t.type === "BOLME") { const p = pos[t.ticker]; if (p && t.qty > 0) { p.qty *= t.qty; p.bq *= t.qty; } }
      else if (t.type === "AL") {
        const p = pos[t.ticker] || (pos[t.ticker] = { qty: 0, bq: 0, bc: 0 });
        p.qty += t.qty; p.bq += t.qty; p.bc += t.amount;
        if (!t.opening) cash -= t.amount;
      } else if (t.type === "SAT") {
        const p = pos[t.ticker] || (pos[t.ticker] = { qty: 0, bq: 0, bc: 0 });
        p.qty -= t.qty;
        cash += t.amount;
      }
    }
    if (day) snap(day);
    const end = points[points.length - 1];
    if (!end || end.date !== TODAY) points.push({ date: TODAY, invested: m.deposits, value: m.total });
    else points[points.length - 1] = { date: TODAY, invested: m.deposits, value: m.total };
    return points;
  }, [txs, px, m.deposits, m.total]);
  const start = rangeStart(period, TODAY);
  const prior = start ? [...ledger].reverse().find((p) => p.date < start) : undefined;
  let series = start ? ledger.filter((p) => p.date >= start) : ledger.slice();
  if (prior && start) series = [{ ...prior, date: start }, ...series];
  if (series.length === 0) series = [{ date: TODAY, invested: m.deposits, value: m.total }];
  const stamp = feed ? dubaiStamp(feed.updatedAt) : null;
  const live = feed?.marketState === "REGULAR";
  const extended = feed?.marketState === "PRE" || feed?.marketState === "POST";
  const chip = !stamp ? "SON KAPANIŞ · 28 Eki 08:32 TSİ" : live ? `CANLI · ${stamp.hm} TSİ` : feed?.marketState === "PRE" ? `ÖN PİYASA · ${stamp.hm} TSİ` : feed?.marketState === "POST" ? `SEANS SONRASI · ${stamp.hm} TSİ` : `SON KAPANIŞ · ${stamp.label} TSİ`;
  const chipFg = live ? C.green : extended ? C.amber : C.green;
  const chipBg = live ? C.greenBg : extended ? C.amberBg : C.greenBg;

  return (
    <div style={{ background: C.bg, color: C.text, minHeight: "100vh", padding: "24px 18px", fontFamily: sans, boxSizing: "border-box" }}>
      <div style={{ maxWidth: 1240, margin: "0 auto", display: "flex", flexDirection: "column", gap: 18 }}>
        <TopNav current="portfoy" />
        <div>
          <div style={{ ...lbl, color: C.blue }}>Haddini Aş · Terminal · Benim Alanım</div>
          <h1 style={{ margin: "6px 0 0", fontSize: 30 }}>Alanım</h1>
          <div style={{ color: C.sub, fontSize: 13, marginTop: 4 }}>Fiyatlar piyasa açıkken yaklaşık 5 dakikada bir otomatik güncellenir (gecikmeli olabilir). Giriş fiyatı = ENBD booked amount ÷ adet.</div>
        </div>

        {/* Özet kutuları */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 14 }}>
          <div style={card}>
            <div style={lbl}>Toplam Portföy</div>
            <div style={{ fontSize: 36, fontWeight: 800, marginTop: 6, ...fig }}>{usd(m.total)}</div>
            <div style={{ color: C.sub, fontSize: 13, marginTop: 4 }}>Hisse {usd(m.stocks, 0)} · Opsiyon $0 · Nakit <span style={{ color: C.amber }}>{usd(m.cash)}</span></div>
          </div>
          <div style={{ ...card, background: m.today >= 0 ? C.greenBg : C.redBg, borderColor: col(m.today) + "55" }}>
            <div style={lbl}>Bugün</div>
            <div style={{ fontSize: 30, fontWeight: 800, color: col(m.today), marginTop: 6, ...fig }}>{sgn(m.today)} · {pct((m.today / m.yday) * 100)}</div>
            <div style={{ color: C.sub, fontSize: 13, marginTop: 4 }}>hisse {sgn(m.today)} · opsiyon $0</div>
          </div>
        </div>
        <div style={{ color: C.sub, fontSize: 13 }}>Yatırılan toplam para {usd(m.deposits, 0)} · Dünkü değer (türetilmiş) {usd(m.yday)}</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 14 }}>
          {perfBox("Toplam Kâr/Zarar (yatırılan paraya göre)", allFix)}
        </div>

        {/* Butonlar */}
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
          <button style={btn(C.green, C.greenBg, true)} onClick={() => { resetForm(); setPanel(panel === "islem" ? "" : "islem"); }}>➕ İşlem Ekle</button>
          <button style={btn(C.amber, C.amberBg)} onClick={() => setPanel(panel === "nakit" ? "" : "nakit")}>💵 Nakit İşlemi</button>
          <button style={btn(C.blue, C.blueBg)} onClick={() => setPanel(panel === "liste" ? "" : "liste")}>⇄ İşlemlerim ({buyCount})</button>
          <button style={btn(C.red, C.redBg)} onClick={() => setPanel(panel === "sim" ? "" : "sim")}>🧮 Simülatör</button>
          {msg && <span style={{ color: C.sub, fontSize: 13, alignSelf: "center" }}>{msg}</span>}
        </div>

        {panel === "islem" && (
          <div style={{ ...card, display: "flex", flexDirection: "column", gap: 12 }}>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button style={btn(C.green, side === "AL" ? C.greenBg : C.card2)} onClick={() => setSide("AL")}>Alış</button>
              <button style={btn(C.red, side === "SAT" ? C.redBg : C.card2)} onClick={() => setSide("SAT")}>Satış</button>
              {editId !== null && <span style={pill(C.amber, C.amberBg)}>düzeltme modu</span>}
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 10 }}>
              <label><div style={lbl}>Hisse</div><input style={inp} value={fTk} placeholder="NVDA" onChange={(e: ChangeEvent<HTMLInputElement>) => setFTk(e.target.value)} /></label>
              <label><div style={lbl}>Adet</div><input style={inp} type="number" value={fQty} onChange={(e: ChangeEvent<HTMLInputElement>) => setFQty(e.target.value)} /></label>
              <label><div style={lbl}>Fiyat</div><input style={inp} type="number" value={fPx} onChange={(e: ChangeEvent<HTMLInputElement>) => setFPx(e.target.value)} /></label>
              <label><div style={lbl}>Tarih</div><input style={inp} value={fDate} onChange={(e: ChangeEvent<HTMLInputElement>) => setFDate(e.target.value)} /></label>
            </div>
            <div><div style={lbl}>Cep</div><div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 6 }}>{["P1 Yatırım", "P2 Moonshot", "P4 Trade"].map((p) => <button key={p} style={btn(C.blue, fPocket === p ? C.blueBg : C.card2)} onClick={() => setFPocket(p)}>{p}</button>)}</div></div>
            {side === "AL" && <label style={{ fontSize: 13, color: C.sub, display: "flex", gap: 8, alignItems: "center" }}><input type="checkbox" checked={fOpen} onChange={(e: ChangeEvent<HTMLInputElement>) => setFOpen(e.target.checked)} /> Bu hisse zaten portföyümde vardı (açılış) — nakitten düşülmez</label>}
            <label><div style={lbl}>Neden?</div><input style={inp} value={fWhy} onChange={(e: ChangeEvent<HTMLInputElement>) => setFWhy(e.target.value)} /></label>
            <div style={{ display: "flex", gap: 8 }}><button style={btn(C.green, C.greenBg, true)} onClick={saveTrade}>Kaydet</button><button style={btn(C.sub, C.card2)} onClick={() => { resetForm(); setPanel(""); }}>Vazgeç</button></div>
          </div>
        )}

        {panel === "nakit" && (
          <div style={{ ...card, display: "flex", flexDirection: "column", gap: 12 }}>
            <div style={{ color: C.sub, fontSize: 13 }}>Defterdeki nakit: <span style={{ color: C.amber, fontWeight: 700 }}>{usd(m.cash)}</span></div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {([["YATIRMA", "Para yatırdım"], ["CEKME", "Para çektim"], ["DUZELT", "Bakiyeyi düzelt"]] as [typeof cType, string][]).map(([k, l]) => <button key={k} style={btn(C.amber, cType === k ? C.amberBg : C.card2)} onClick={() => setCType(k)}>{l}</button>)}
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 10 }}>
              <label><div style={lbl}>{cType === "DUZELT" ? "Yeni bakiye" : "Tutar"}</div><input style={inp} type="number" value={cAmt} onChange={(e: ChangeEvent<HTMLInputElement>) => setCAmt(e.target.value)} /></label>
              <label><div style={lbl}>Tarih</div><input style={inp} value={cDate} onChange={(e: ChangeEvent<HTMLInputElement>) => setCDate(e.target.value)} /></label>
              <label><div style={lbl}>Not</div><input style={inp} value={cNote} onChange={(e: ChangeEvent<HTMLInputElement>) => setCNote(e.target.value)} /></label>
            </div>
            <div><button style={btn(C.amber, C.amberBg)} onClick={saveCash}>Kaydet</button></div>
          </div>
        )}

        {panel === "liste" && (
          <div style={{ ...card, overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead><tr>{["Tarih", "Tür", "Hisse", "Cep", "Adet", "Fiyat", "Tutar", ""].map((h, i) => <th key={i} style={{ ...lbl, padding: 8, textAlign: i < 4 ? "left" : "right", borderBottom: `1px solid ${C.border}` }}>{h}</th>)}</tr></thead>
              <tbody>{txSorted.map((t) => { const [l, fg, bg] = typeLbl[t.type]; return (
                <tr key={t.id}>
                  <td style={{ ...td, textAlign: "left" }}>{fmtD(t.date)}</td>
                  <td style={{ ...td, textAlign: "left" }}><span style={pill(fg, bg)}>{l}</span>{t.opening ? <span style={{ ...pill(C.sub, C.card2), marginLeft: 4 }}>açılış</span> : null}</td>
                  <td style={{ ...td, textAlign: "left", fontWeight: 600 }}>{t.ticker || "—"}</td>
                  <td style={{ ...td, textAlign: "left", color: C.sub }}>{t.pocket || "Nakit"}</td>
                  <td style={{ ...td, ...fig }}>{t.qty || "—"}</td><td style={{ ...td, ...fig }}>{t.price ? usd(t.price, 4) : "—"}</td>
                  <td style={{ ...td, ...fig }}>{usd(t.amount)}</td>
                  <td style={td}>{(t.type === "AL" || t.type === "SAT") && <button style={{ ...btn(C.blue, C.blueBg), padding: "3px 8px", fontSize: 12 }} onClick={() => editTx(t)}>düzelt</button>} <button style={{ ...btn(C.red, C.redBg), padding: "3px 8px", fontSize: 12 }} onClick={() => setTxs(txs.filter((x) => x.id !== t.id))}>sil</button></td>
                </tr>); })}</tbody>
            </table>
            <div style={{ marginTop: 10 }}><button style={btn(C.sub, C.card2)} onClick={() => { setTxs(initial()); manualRef.current = new Set(); setManual([]); setPx(PX0); setStage({}); setMsg("Ekstre verisine dönüldü."); }}>Ekstre verisine sıfırla</button></div>
          </div>
        )}

        {panel === "sim" && (() => { const r = m.rows.find((x) => x.tk === simTk.toUpperCase()); const ch = (parseFloat(simPct) || 0) / 100; const d = r ? r.val * ch : 0; return (
          <div style={{ ...card, display: "flex", flexWrap: "wrap", gap: 12, alignItems: "flex-end" }}>
            <label><div style={lbl}>Hisse</div><input style={{ ...inp, width: 110 }} value={simTk} onChange={(e: ChangeEvent<HTMLInputElement>) => setSimTk(e.target.value)} /></label>
            <label><div style={lbl}>Fiyat değişimi %</div><input style={{ ...inp, width: 110 }} type="number" value={simPct} onChange={(e: ChangeEvent<HTMLInputElement>) => setSimPct(e.target.value)} /></label>
            <div style={{ fontSize: 14 }}>{r ? <>Pozisyon etkisi <b style={{ color: col(d) }}>{sgn(d)}</b> · yeni toplam {usd(m.total + d)} ({pct((d / m.total) * 100)})</> : <span style={{ color: C.sub }}>Portföyde yok</span>}</div>
          </div>); })()}

        <div style={{ ...lbl, display: "flex", gap: 8, alignItems: "center" }}><span>Fiyatlar</span><span style={pill(chipFg, chipBg)}>{chip}</span></div>

        {/* Alt portföy dağılımı */}
        <div style={{ ...card, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 18, alignItems: "center" }}>
          <div>
            <div style={lbl}>Alt Portföy Dağılımı</div>
            <table style={{ width: "100%", borderCollapse: "collapse", marginTop: 10 }}>
              <thead><tr>{["Cep", "Değer", "Pay"].map((h, i) => <th key={h} style={{ ...lbl, padding: 8, textAlign: i ? "right" : "left", borderBottom: `1px solid ${C.border}` }}>{h}</th>)}</tr></thead>
              <tbody>{parts.map((p) => <tr key={p.l}><td style={{ ...td, textAlign: "left" }}><span style={{ display: "inline-block", width: 9, height: 9, borderRadius: 9, background: p.c, marginRight: 8 }} />{p.l}</td><td style={{ ...td, ...fig }}>{usd(p.v)}</td><td style={{ ...td, ...fig }}>{((p.v / m.total) * 100).toFixed(1)}%</td></tr>)}</tbody>
            </table>
            <div style={{ fontSize: 12, color: C.sub, marginTop: 8 }}>Nakit tek havuzdur, ceplere ayrılmaz.</div>
          </div>
          <svg viewBox="0 0 180 180" width="100%" style={{ maxHeight: 220 }}>
            <circle cx={90} cy={90} r={70} fill="none" stroke={C.card2} strokeWidth={22} />
            {arcs.map((a, i) => <path key={i} d={a.d} fill="none" stroke={a.c} strokeWidth={22} />)}
            <text x={90} y={84} textAnchor="middle" fill={C.sub} fontSize={10} fontWeight={600}>TOPLAM</text>
            <text x={90} y={104} textAnchor="middle" fill={C.text} fontSize={18} fontWeight={800} style={fig}>${(m.total / 1000).toFixed(0)}K</text>
          </svg>
        </div>

        {/* Performans grafiği */}
        <div style={card}>
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 10, alignItems: "center" }}>
            <div style={{ fontSize: 17, fontWeight: 700 }}>Toplam Portföy Performansı</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>{["1H", "MTD", "1A", "3A", "YTD", "All"].map((p) => <button key={p} type="button" data-range={p} data-active={period === p ? "true" : "false"} onClick={() => setPeriod(p)} style={{ ...btn(C.blue, C.card2, period === p), padding: "4px 10px", fontSize: 12 }}>{p}</button>)}</div>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "6px 16px", marginTop: 10, fontSize: 13, fontFamily: sans }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}><svg width="28" height="12" aria-hidden="true"><line x1="1" y1="6" x2="27" y2="6" stroke={C.green} strokeWidth="2.5" strokeLinecap="round" /></svg>Portföy değeri</span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}><svg width="28" height="12" aria-hidden="true"><line x1="1" y1="6" x2="27" y2="6" stroke={C.amber} strokeWidth="1.5" strokeDasharray="5 4" /></svg>Yatırılan para</span>
          </div>
          <div ref={chartBox}>
          <svg data-period={period} viewBox="0 0 1200 236" width="100%" style={{ marginTop: 8 }}>
            {(() => {
              const x0 = 64, x1 = 1160, yTop = 28, yBot = 188;
              const ys = series.flatMap((p) => [p.invested, p.value]);
              let lo = Math.min(...ys), hi = Math.max(...ys);
              if (!(hi > lo)) { const pad0 = Math.max(Math.abs(hi) * 0.08, 1000); lo -= pad0; hi += pad0; }
              else { const pad = (hi - lo) * 0.14; lo -= pad; hi += pad; }
              const y = (v: number) => yBot - ((v - lo) / (hi - lo)) * (yBot - yTop);
              const step = niceStep(hi - lo);
              const ticks: number[] = [];
              for (let v = Math.ceil(lo / step) * step; v <= hi + step * 0.01; v += step) ticks.push(v);
              const t0 = Date.parse(series[0].date), tN = Date.parse(series[series.length - 1].date);
              const xOf = (date: string, i: number) => tN === t0 ? x0 + (series.length > 1 ? (i / (series.length - 1)) * (x1 - x0) : (x1 - x0) / 2) : x0 + ((Date.parse(date) - t0) / (tN - t0)) * (x1 - x0);
              const pts = series.map((p, i) => ({ ...p, x: xOf(p.date, i), yv: y(p.value), yi: y(p.invested) }));
              const valueLine = pts.map((p, i) => `${i ? "L" : "M"} ${p.x.toFixed(1)} ${p.yv.toFixed(1)}`).join(" ");
              const area = `${valueLine} L ${pts[pts.length - 1].x.toFixed(1)} ${yBot} L ${pts[0].x.toFixed(1)} ${yBot} Z`;
              const investedLine = pts.map((p, i) => `${i ? "L" : "M"} ${p.x.toFixed(1)} ${p.yi.toFixed(1)}`).join(" ");
              const labelY = (yy: number) => (yy < yTop + 16 ? yy + 18 : yy - 8);
              const a = pts[0], b = pts[pts.length - 1];
              const xLabels = axisDates(pts, chartW);
              return (<>
                {ticks.map((v) => <line key={v} x1={x0} x2={x1} y1={y(v)} y2={y(v)} stroke={C.border} />)}
                {ticks.map((v) => <text key={`t${v}`} x={x0 - 8} y={y(v) + 4} textAnchor="end" fill={C.sub} fontSize={12} style={fig}>{axisMoney(v)}</text>)}
                <line x1={x0} x2={x1} y1={yBot} y2={yBot} stroke={C.border} />
                {xLabels.map((p, i) => {
                  const anchor = i === 0 ? "start" : i === xLabels.length - 1 ? "end" : "middle";
                  return (
                    <g key={p.date}>
                      <line x1={p.x} x2={p.x} y1={yBot} y2={yBot + 5} stroke={C.border} />
                      <text x={p.x} y={yBot + 20} textAnchor={anchor} fill={C.sub} fontSize={12} style={{ fontFamily: sans }}>{fmtD(p.date)}</text>
                    </g>
                  );
                })}
                <path d={area} fill={C.green} opacity={0.12} />
                <path d={investedLine} fill="none" stroke={C.amber} strokeWidth={1.5} strokeDasharray="5 4" />
                <path d={valueLine} fill="none" stroke={C.green} strokeWidth={2.5} />
                {pts.map((p) => <circle key={p.date + p.x} cx={p.x} cy={p.yv} r={3.5} fill={C.green} />)}
                <text x={a.x + 8} y={labelY(a.yv)} fill={C.text} fontSize={13} style={fig}>{fmtD(a.date)} {usd(a.value, 0)}</text>
                <text x={b.x - 8} y={labelY(b.yv)} textAnchor="end" fill={C.text} fontSize={13} style={fig}>{fmtD(b.date)} {usd(b.value, 0)}</text>
              </>);
            })()}
          </svg>
          </div>
          <div style={{ fontSize: 12, color: C.sub }}>Seçili aralıktaki defter tarihleri. Ara günler uydurulmadı.</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 12, marginTop: 14 }}>
            {[["Şimdi", usd(m.total), C.text], ["Yatırılan para", usd(m.deposits, 0), C.text], ["Kâr/Zarar (yatırılana göre)", `${sgn(chartPl.pl, 0)} · ${pct(chartPl.pc)}`, col(chartPl.pl)], ["ATH'den uzaklık", pct(((m.total - ath) / ath) * 100), m.total >= ath ? C.green : C.red]].map(([l, v, c]) => (
              <div key={l} style={{ ...card, background: C.card2 }}><div style={lbl}>{l}</div><div style={{ fontSize: 20, fontWeight: 700, color: c, marginTop: 6, ...fig }}>{v}</div></div>))}
          </div>
        </div>

        {/* Son işlemler */}
        <div style={card}>
          <div onClick={() => setShowTx(!showTx)} style={{ cursor: "pointer", fontSize: 17, fontWeight: 700 }}>{showTx ? "▾" : "▸"} Son İşlemler</div>
          {showTx && <div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 10 }}>{txSorted.slice(0, 10).map((t) => { const [l, fg, bg] = typeLbl[t.type]; return (
            <div key={t.id} style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center", fontSize: 13, padding: "6px 0", borderBottom: `1px solid ${C.border}` }}>
              <span style={{ color: C.sub, width: 50 }}>{fmtD(t.date)}</span><span style={pill(fg, bg)}>{l}</span>
              <b>{t.ticker}</b>{t.qty ? <span style={fig}>{t.qty} × {usd(t.price, 2)}</span> : null}<span style={{ marginLeft: "auto", ...fig }}>{usd(t.amount)}</span>
            </div>); })}</div>}
        </div>

        {/* P1 Yatırım */}
        <div style={card}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center" }}><span style={{ fontSize: 17, fontWeight: 700 }}>P1 Yatırım</span><span style={pill(C.green, C.greenBg)}>{m.rows.length} pozisyon</span><span style={{ color: C.sub, fontSize: 13, ...fig }}>{usd(m.stocks)}</span></div>
          <div style={{ overflowX: "auto", marginTop: 10 }}>
            <table style={{ width: colW.reduce((s, w) => s + w, 0), tableLayout: "fixed", borderCollapse: "collapse" }}>
              <colgroup>{colW.map((w, i) => <col key={HOLD_COLS[i].k} style={{ width: w }} />)}</colgroup>
              <thead><tr>{th("tk", "Hisse", true)}{th("dpp", "Gün kapanışı %")}{th("plp", "Toplam %")}{th("dpl", "Gün kapanışı K/Z $")}{th("pl", "Toplam K/Z $")}{th("lot", "Lot")}{th("avg", "Ort. Maliyet")}{th("px", "Bugünkü Fiyat")}{th("val", "Poz. Değeri")}</tr></thead>
              <tbody>
                {sorted.map((r) => (
                  <tr key={r.tk}>
                    <td style={{ ...td, textAlign: "left" }}><b>{r.tk}</b> <span style={{ color: C.sub, fontSize: 11 }}>{NAMES[r.tk] ?? ""}{r.placeholder ? " · fiyat güncellenmeli" : ""}</span></td>
                    <td style={{ ...td, ...fig, color: col(r.dpp) }}>{pct(r.dpp)}</td>
                    <td style={{ ...td, ...fig, color: col(r.plp) }}>{pct(r.plp)}</td>
                    <td style={{ ...td, ...fig, color: col(r.dpl) }}>{sgn(r.dpl)}</td>
                    <td style={{ ...td, ...fig, color: col(r.pl) }}>{sgn(r.pl)}</td>
                    <td style={{ ...td, ...fig }}>{r.lot}</td>
                    <td style={{ ...td, ...fig }}>{usd(r.avg)}</td>
                    <td style={{ ...td, ...fig }}><input type="number" step="0.01" value={String(r.px)} onChange={(e: ChangeEvent<HTMLInputElement>) => { const v = parseFloat(e.target.value); if (!isNaN(v)) { const prev = r.px / (1 + r.dpp / 100); manualRef.current.add(r.tk); setManual((list) => (list.includes(r.tk) ? list : [...list, r.tk])); setPx({ ...px, [r.tk]: [v, prev > 0 ? (v / prev - 1) * 100 : 0] }); } }} style={{ ...inp, width: 90, textAlign: "right", padding: "3px 6px" }} /></td>
                    <td style={{ ...td, ...fig }}>{usd(r.val)}</td>
                  </tr>))}
                <tr style={{ fontWeight: 700 }}>
                  <td style={{ ...td, textAlign: "left" }}>TOPLAM</td>
                  <td style={{ ...td, ...fig, color: col(tot.dpl) }}>{pct((tot.dpl / (tot.val - tot.dpl)) * 100)}</td>
                  <td style={{ ...td, ...fig, color: col(tot.pl) }}>{pct((tot.pl / tot.inv) * 100)}</td>
                  <td style={{ ...td, ...fig, color: col(tot.dpl) }}>{sgn(tot.dpl)}</td>
                  <td style={{ ...td, ...fig, color: col(tot.pl) }}>{sgn(tot.pl)}</td>
                  <td style={td} /><td style={td} /><td style={td} />
                  <td style={{ ...td, ...fig }}>{usd(tot.val)}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div style={{ fontSize: 12, color: C.sub, marginTop: 8, display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
            <span>Nakit tek havuzdur, ceplere ayrılmaz. Sütun kenarını sürükleyerek genişliği ayarlayın.</span>
            {colsCustom && <button type="button" style={{ ...btn(C.sub, C.card2), padding: "4px 10px", fontSize: 12 }} onClick={() => saveCols(defaultCols())}>Sütunları sıfırla</button>}
          </div>
        </div>

        <div style={card}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "baseline" }}>
            <span style={{ fontSize: 17, fontWeight: 700 }}>Satışlar ve Gerçekleşen Kâr/Zarar</span>
            <span style={pill(C.sub, C.card2)}>{sales.rows.length} satış</span>
          </div>
          <div style={{ color: C.sub, fontSize: 13, marginTop: 6 }}>ENBD'nin satış anındaki ortalama maliyete göre yazdığı gerçekleşen kâr/zarar. Satış fiyatı = satış tutarı ÷ adet. 20 Kas SNDK 1→8 bölünmesi satış değildir.</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 12, marginTop: 14 }}>
            <div style={{ ...card, background: sales.total >= 0 ? C.greenBg : C.redBg, borderColor: col(sales.total) + "55" }}>
              <div style={lbl}>Toplam gerçekleşen K/Z</div>
              <div style={{ fontSize: 28, fontWeight: 800, color: col(sales.total), marginTop: 6, ...fig }}>{sgn(sales.total)}</div>
            </div>
            <div style={{ ...card, background: C.card2 }}>
              <div style={lbl}>Kârlı / zararlı satış</div>
              <div style={{ fontSize: 28, fontWeight: 800, marginTop: 6, ...fig }}><span style={{ color: C.green }}>{sales.wins}</span> <span style={{ color: C.sub }}>/</span> <span style={{ color: C.red }}>{sales.losses}</span></div>
            </div>
            <div style={{ ...card, background: C.card2 }}>
              <div style={lbl}>Satış sayısı</div>
              <div style={{ fontSize: 28, fontWeight: 800, marginTop: 6, ...fig }}>{sales.rows.length}</div>
            </div>
          </div>
          <div style={{ overflowX: "auto", marginTop: 14, WebkitOverflowScrolling: "touch" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 760 }}>
              <thead><tr>{["Tarih", "Hisse", "Adet", "Satış fiyatı", "Ortalama maliyet", "Satış tutarı", "Gerçekleşen K/Z", "K/Z %"].map((h, i) => <th key={h} style={{ ...lbl, padding: "10px 8px", textAlign: i < 2 ? "left" : "right", borderBottom: `1px solid ${C.border}`, whiteSpace: "nowrap" }}>{h}</th>)}</tr></thead>
              <tbody>
                {sales.rows.map((r) => (
                  <tr key={r.id}>
                    <td style={{ ...td, textAlign: "left" }}>{fmtD(r.date)}</td>
                    <td style={{ ...td, textAlign: "left" }}><b>{r.tk}</b> <span style={{ color: C.sub, fontSize: 11 }}>{NAMES[r.tk] ?? ""}</span></td>
                    <td style={{ ...td, ...fig }}>{r.qty}</td>
                    <td style={{ ...td, ...fig }}>{usd(r.px)}</td>
                    <td style={{ ...td, ...fig }}>{usd(r.avg)}</td>
                    <td style={{ ...td, ...fig }}>{usd(r.proceeds)}</td>
                    <td style={{ ...td, ...fig, color: col(r.pl), fontWeight: 700 }}>{sgn(r.pl)}</td>
                    <td style={{ ...td, ...fig, color: col(r.pc) }}>{pct(r.pc)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div style={{ ...lbl, marginTop: 16 }}>Hisse bazında</div>
          <div style={{ overflowX: "auto", marginTop: 8, WebkitOverflowScrolling: "touch" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 520 }}>
              <thead><tr>{["Hisse", "Satış", "Adet", "Satış tutarı", "Gerçekleşen K/Z"].map((h, i) => <th key={h} style={{ ...lbl, padding: "10px 8px", textAlign: i ? "right" : "left", borderBottom: `1px solid ${C.border}`, whiteSpace: "nowrap" }}>{h}</th>)}</tr></thead>
              <tbody>
                {sales.symbols.map((g) => (
                  <tr key={g.tk}>
                    <td style={{ ...td, textAlign: "left" }}><b>{g.tk}</b> <span style={{ color: C.sub, fontSize: 11 }}>{NAMES[g.tk] ?? ""}</span></td>
                    <td style={{ ...td, ...fig }}>{g.n}</td>
                    <td style={{ ...td, ...fig }}>{g.qty}</td>
                    <td style={{ ...td, ...fig }}>{usd(g.proceeds)}</td>
                    <td style={{ ...td, ...fig, color: col(g.pl), fontWeight: 700 }}>{sgn(g.pl)}</td>
                  </tr>
                ))}
                <tr style={{ fontWeight: 700 }}>
                  <td style={{ ...td, textAlign: "left" }}>TOPLAM</td>
                  <td style={{ ...td, ...fig }}>{sales.rows.length}</td>
                  <td style={td} />
                  <td style={{ ...td, ...fig }}>{usd(sales.rows.reduce((s, r) => s + r.proceeds, 0))}</td>
                  <td style={{ ...td, ...fig, color: col(sales.total) }}>{sgn(sales.total)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Gösterge açıklamaları */}
        <div style={card}>
          <div style={lbl}>Gösterge Açıklamaları</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 10, fontSize: 13 }}>
            <span style={pill(C.green, C.greenBg)}>Evre 2 · yükseliş</span><span style={pill(C.amber, C.amberBg)}>Evre 3 · tepe/dağıtım</span><span style={pill(C.red, C.redBg)}>Evre 4 · düşüş</span><span style={pill(C.amber, C.amberBg)}>Nakit</span>
          </div>
          <div onClick={() => setShowF(!showF)} style={{ cursor: "pointer", color: C.blue, marginTop: 12, fontSize: 14 }}>{showF ? "▾" : "▸"} Nasıl hesaplanır? (her sayının formülü)</div>
          {showF && <ul style={{ color: C.sub, fontSize: 13, lineHeight: 1.8, marginTop: 8 }}>
            <li>Pozisyon değeri = lot × fiyat. Toplam portföy = hisse + opsiyon ($0) + nakit.</li>
            <li>Nakit = para girişleri + temettüler − alımlar + satışlar (açılış işaretli alımlar düşülmez).</li>
            <li>Ort. maliyet = Σ(adet × fiyat) ÷ Σ adet (alımlar). Toplam K/Z = poz. değeri − yatırılan.</li>
            <li>Önceki kapanış = fiyat ÷ (1 + gün kapanışı %). Gün kapanışı K/Z $ = Σ lot × (fiyat − önceki kapanış); Dünkü değer = toplam − gün kapanışı K/Z $; Gün kapanışı % = gün kapanışı K/Z $ ÷ dünkü değer.</li>
            <li>Toplam Kâr/Zarar = güncel toplam portföy − yatırılan toplam para (para girişleri − çekimler). % = kâr ÷ yatırılan para. Örnek: yatırılan 70.000 $, toplam 70.500 $ ise +500 $, %0,71.</li>
            <li>Gerçekleşen K/Z, ENBD'nin satış tutarı ile satış anındaki ortalama maliyet arasındaki farktır. Bölünme (SNDK 1→8) satır değildir; adedi katlar, toplam maliyeti değiştirmez.</li>
                      </ul>}
        </div>

        {/* Karar günlüğü */}
        <div style={card}>
          <div style={{ fontSize: 17, fontWeight: 700 }}>Karar Günlüğü</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 10, alignItems: "center" }}>
            <input style={{ ...inp, width: 110 }} placeholder="Hisse" value={jTk} onChange={(e: ChangeEvent<HTMLInputElement>) => setJTk(e.target.value)} />
            {["Aldım", "Sattım", "İzliyorum"].map((k) => <button key={k} style={{ ...btn(C.blue, jK === k ? C.blueBg : C.card2), padding: "6px 10px" }} onClick={() => setJK(k)}>{k}</button>)}
            <input style={{ ...inp, flex: "1 1 200px", width: "auto" }} placeholder="Not" value={jNote} onChange={(e: ChangeEvent<HTMLInputElement>) => setJNote(e.target.value)} />
            <button style={btn(C.green, C.greenBg, true)} onClick={() => { if (!jTk.trim()) return; setJournal([{ tk: jTk.trim().toUpperCase(), k: jK, note: jNote, d: TODAY }, ...journal]); setJTk(""); setJNote(""); }}>Kaydet</button>
          </div>
          {journal.map((j, i) => <div key={i} style={{ fontSize: 13, padding: "6px 0", borderBottom: `1px solid ${C.border}` }}><span style={{ color: C.sub }}>{fmtD(j.d)}</span> · <b>{j.tk}</b> · {j.k} {j.note && `· ${j.note}`}</div>)}
        </div>
      </div>
    </div>
  );
}


