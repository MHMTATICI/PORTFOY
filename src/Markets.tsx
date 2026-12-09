import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import groups from "./market-symbols.json" with { type: "json" };
import { CALENDAR, CALENDAR_NOTE } from "./calendar";
import { TopNav } from "./nav";

const C = { bg: "#070b16", card: "#0e1527", card2: "#121b31", border: "#1f2a44", text: "#e6ebf5", sub: "#8a96b0", green: "#22c55e", red: "#ef4444", amber: "#f59e0b", blue: "#3b82f6", greenBg: "#0f2a1c", redBg: "#2a1111" };
const sans = "'Geist Variable', ui-sans-serif, system-ui, sans-serif";
const fig = { fontFamily: sans, fontVariantNumeric: "tabular-nums" as const };
const FEED = "https://raw.githubusercontent.com/MHMTATICI/PORTFOY/markets/markets.json";

type Row = { symbol: string; name: string; digits: number; kind?: string };
type Quote = { price: number; prevClose: number; marketState?: string; ext?: number | null; spark?: number[] };
type Feed = { updatedAt: string; quotes: Record<string, Quote> };

const STATE: Record<string, string> = { REGULAR: "Açık", PRE: "Açılış öncesi", POST: "Kapanış sonrası", CLOSED: "Kapalı" };

function fmt(n: number, d: number) {
  return n.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
}
function signed(n: number, d: number) {
  const sign = n > 0 ? "+" : n < 0 ? "−" : "";
  return sign + fmt(Math.abs(n), d);
}
function priceText(row: Row, price: number) {
  return row.kind === "yield" ? `${fmt(price, row.digits)}%` : fmt(price, row.digits);
}
function tone(n: number) {
  return n > 0 ? C.green : n < 0 ? C.red : C.sub;
}
function move(q: Quote | undefined) {
  if (!q || !(q.prevClose > 0) || !(q.price > 0)) return null;
  const ch = q.price - q.prevClose;
  return { ch, pc: (ch / q.prevClose) * 100 };
}
function stateOf(q: Quote | undefined) {
  const raw = String(q?.marketState || "CLOSED").toUpperCase();
  if (raw.startsWith("PRE")) return "PRE";
  if (raw.startsWith("POST")) return "POST";
  if (raw.includes("REGULAR")) return "REGULAR";
  return "CLOSED";
}
function dubai(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Dubai", day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(d);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  const months = ["", "Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];
  return `${Number(get("day"))} ${months[Number(get("month"))]} ${get("hour")}:${get("minute")}`;
}
function eventMs(date: string, time: string) {
  return Date.parse(`${date}T${time}:00+04:00`);
}

function Spark({ pts, up }: { pts: number[] | undefined; up: boolean }) {
  if (!pts || pts.length < 2) return <svg viewBox="0 0 120 36" width="120" height="36" aria-hidden="true" />;
  const lo = Math.min(...pts);
  const hi = Math.max(...pts);
  const span = hi - lo || 1;
  const d = pts.map((v, i) => {
    const x = (i / (pts.length - 1)) * 120;
    const y = 34 - ((v - lo) / span) * 30;
    return `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join(" ");
  return (
    <svg viewBox="0 0 120 36" width="120" height="36" aria-hidden="true">
      <path d={d} fill="none" stroke={up ? C.green : C.red} strokeWidth="1.7" />
    </svg>
  );
}

function Pill({ state }: { state: string }) {
  const label = STATE[state] ?? "Kapalı";
  const color = state === "REGULAR" ? C.green : state === "PRE" || state === "POST" ? C.amber : C.sub;
  return <span style={{ color, fontSize: 11, fontWeight: 700, letterSpacing: "0.04em", textTransform: "uppercase" }}>{label}</span>;
}

const th: CSSProperties = { fontSize: 11, letterSpacing: "0.06em", color: C.sub, textTransform: "uppercase", fontWeight: 600, textAlign: "right", padding: "8px 8px", borderBottom: `1px solid ${C.border}`, whiteSpace: "nowrap" };
const td: CSSProperties = { padding: "9px 8px", textAlign: "right", borderBottom: `1px solid ${C.border}`, fontSize: 14, whiteSpace: "nowrap", ...fig };

function QuoteTable({ rows, quotes, extra }: { rows: Row[]; quotes: Record<string, Quote>; extra?: boolean }) {
  return (
    <div style={{ overflowX: "auto", WebkitOverflowScrolling: "touch" }}>
      <table style={{ width: "100%", borderCollapse: "collapse", minWidth: extra ? 720 : 640 }}>
        <thead>
          <tr>
            <th style={{ ...th, textAlign: "left" }}>Enstrüman</th>
            <th style={th}>Fiyat</th>
            <th style={th}>Değişim</th>
            <th style={th}>%</th>
            {extra ? <th style={th}>Seans dışı</th> : null}
            <th style={{ ...th, textAlign: "left" }}>Durum</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const q = quotes[row.symbol];
            const m = move(q);
            const state = stateOf(q);
            const ext = q && (state === "PRE" || state === "POST") && q.ext && q.ext > 0 ? q.ext : null;
            return (
              <tr key={row.symbol}>
                <td style={{ ...td, textAlign: "left", fontVariantNumeric: "normal" }}><b>{row.name}</b> <span style={{ color: C.sub, fontSize: 11 }}>{row.symbol}</span></td>
                <td style={td}>{q ? priceText(row, q.price) : "—"}</td>
                <td style={{ ...td, color: m ? tone(m.ch) : C.sub }}>{m ? signed(m.ch, row.kind === "yield" ? 3 : row.digits) : "—"}</td>
                <td style={{ ...td, color: m ? tone(m.pc) : C.sub }}>{row.kind === "yield" ? "—" : m ? `${signed(m.pc, 2)}%` : "—"}</td>
                {extra ? <td style={td}>{ext ? `${state === "PRE" ? "Öncesi" : "Sonrası"} ${priceText(row, ext)}` : "—"}</td> : null}
                <td style={{ ...td, textAlign: "left" }}><Pill state={state} /></td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default function Markets() {
  const [feed, setFeed] = useState<Feed | null>(null);
  const [err, setErr] = useState("");
  useEffect(() => {
    document.title = "Piyasalar — Alanım";
    let stop = false;
    const pull = async () => {
      try {
        const res = await fetch(`${FEED}?t=${Date.now()}`);
        if (!res.ok) throw new Error(String(res.status));
        const data = (await res.json()) as Feed;
        if (!stop && data && data.quotes) { setFeed(data); setErr(""); }
      } catch {
        if (!stop) setErr("Piyasa akışı şu an okunamadı.");
      }
    };
    pull();
    const id = window.setInterval(pull, 60_000);
    return () => { stop = true; window.clearInterval(id); };
  }, []);

  const quotes = feed?.quotes ?? {};
  const now = Date.now();
  const upcoming = CALENDAR.map((ev) => ({ ...ev, at: eventMs(ev.date, ev.time) })).sort((a, b) => a.at - b.at);

  return (
    <div style={{ background: C.bg, color: C.text, minHeight: "100vh", padding: "20px 16px 32px", fontFamily: sans, boxSizing: "border-box" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto", display: "flex", flexDirection: "column", gap: 16 }}>
        <TopNav current="piyasalar" />
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 8, alignItems: "flex-end" }}>
          <div>
            <h1 style={{ margin: 0, fontSize: 28, fontWeight: 800 }}>Piyasalar</h1>
            <div style={{ color: C.sub, fontSize: 13, marginTop: 4 }}>Vadeli kontratlar nakit seans açılmadan önce de güncellenir. Saatler Dubai (UTC+4).</div>
          </div>
          <div style={{ color: C.sub, fontSize: 13, ...fig }}>{feed ? `Son veri ${dubai(feed.updatedAt)} Dubai` : "Veri bekleniyor"}</div>
        </div>
        {err && !feed ? <div style={{ color: C.amber, fontSize: 13 }}>{err}</div> : null}

        <section style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: 14 }}>
          <div style={{ fontSize: 16, fontWeight: 800 }}>Vadeli endeks kontratları</div>
          <div style={{ color: C.sub, fontSize: 12, marginTop: 2 }}>Gecelik ve açılış öncesi hareket buradan okunur.</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 10, marginTop: 12 }}>
            {groups.futures.map((row) => {
              const q = quotes[row.symbol];
              const m = move(q);
              const up = (m?.ch ?? 0) >= 0;
              return (
                <div key={row.symbol} style={{ background: C.card2, border: `1px solid ${C.border}`, borderRadius: 12, padding: 12 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "baseline" }}>
                    <b>{row.name}</b>
                    <Pill state={stateOf(q)} />
                  </div>
                  <div style={{ fontSize: 28, fontWeight: 800, marginTop: 6, ...fig }}>{q ? fmt(q.price, row.digits) : "—"}</div>
                  <div style={{ color: m ? tone(m.ch) : C.sub, fontWeight: 700, ...fig }}>{m ? `${signed(m.ch, row.digits)}  ${signed(m.pc, 2)}%` : "—"}</div>
                  <div style={{ marginTop: 8 }}><Spark pts={q?.spark} up={up} /></div>
                </div>
              );
            })}
          </div>
        </section>

        <section style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: 14 }}>
          <div style={{ fontSize: 16, fontWeight: 800, marginBottom: 8 }}>Spot endeksler</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {groups.indices.map((row) => {
              const q = quotes[row.symbol];
              const m = move(q);
              return (
                <div key={row.symbol} style={{ display: "grid", gridTemplateColumns: "1fr auto auto", gap: 10, alignItems: "center", borderBottom: `1px solid ${C.border}`, paddingBottom: 8 }}>
                  <div>
                    <b>{row.name}</b>
                    <div style={{ marginTop: 2 }}><Pill state={stateOf(q)} /></div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontWeight: 800, ...fig }}>{q ? fmt(q.price, row.digits) : "—"}</div>
                    <div style={{ color: m ? tone(m.ch) : C.sub, fontSize: 13, ...fig }}>{m ? `${signed(m.ch, row.digits)} · ${signed(m.pc, 2)}%` : "—"}</div>
                  </div>
                  <Spark pts={q?.spark} up={(m?.ch ?? 0) >= 0} />
                </div>
              );
            })}
          </div>
        </section>

        <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 12 }}>
          <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: 14 }}>
            <div style={{ fontSize: 16, fontWeight: 800, marginBottom: 8 }}>Makro</div>
            <QuoteTable rows={groups.macro as Row[]} quotes={quotes} />
            <div style={{ color: C.sub, fontSize: 12, marginTop: 8 }}>2 yıllık, nakit getiri serisi yerine 2YY=F vadeli getirisidir. Getiride yüzde sütunu yoktur; değişim puan cinsindendir.</div>
          </div>
          <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: 14 }}>
            <div style={{ fontSize: 16, fontWeight: 800 }}>Ekonomi takvimi</div>
            <div style={{ color: C.sub, fontSize: 12, margin: "4px 0 10px" }}>{CALENDAR_NOTE}</div>
            {upcoming.map((ev) => {
              const past = ev.at < now;
              return (
                <div key={ev.date + ev.time + ev.title} style={{ display: "flex", gap: 10, padding: "8px 0", borderBottom: `1px solid ${C.border}`, opacity: past ? 0.55 : 1 }}>
                  <div style={{ width: 92, color: C.sub, ...fig }}>{ev.date.slice(8)}.{ev.date.slice(5, 7)} {ev.time}</div>
                  <div>
                    <b>{ev.title}</b>
                    <div style={{ color: C.sub, fontSize: 12 }}>{ev.detail}{past ? " · geçti" : ""}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: 14 }}>
          <div style={{ fontSize: 16, fontWeight: 800, marginBottom: 8 }}>Teknoloji hisseleri</div>
          <QuoteTable rows={groups.tech as Row[]} quotes={quotes} extra />
        </section>

        <div style={{ color: C.sub, fontSize: 12 }}>Kaynak: Yahoo Finance, gecikmeli. Akış markets dalındaki markets.json dosyasıdır; vadeli seans açıkken yaklaşık 3 dakikada bir, kapalıyken 15 dakikada bir yenilenir. Sayfa dakikada bir bakar. Portföy fiyatları ayrı akışta kalır.</div>
      </div>
    </div>
  );
}
