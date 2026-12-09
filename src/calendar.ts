export type CalEvent = { date: string; time: string; title: string; detail: string };

// Hand-maintained. Dubai clock is UTC+4. US releases are 08:30 America/New_York,
// which is 17:30 in Dubai while the US is on standard time. There is no live calendar feed.
export const CALENDAR: CalEvent[] = [
  { date: "2026-12-09", time: "23:00", title: "FOMC faiz kararı", detail: "ABD 14:00 ET" },
  { date: "2026-12-09", time: "23:30", title: "FOMC basın toplantısı", detail: "ABD 14:30 ET" },
  { date: "2026-12-10", time: "17:30", title: "TÜFE (CPI), Kasım", detail: "BLS 08:30 ET" },
  { date: "2026-12-15", time: "17:30", title: "ÜFE (PPI), Kasım", detail: "BLS 08:30 ET" },
  { date: "2027-01-08", time: "17:30", title: "İstihdam raporu (payrolls), Aralık", detail: "BLS 08:30 ET" },
];

export const CALENDAR_NOTE = "Takvim elde tutulur. Ücretsiz bir takvim akışı yok; saatler BLS takviminden ve FOMC karar saatinden yazıldı.";
