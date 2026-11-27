/**
 * Čas v pásme Europe/Prague a kalendárne dni — čistý modul bez React Native závislostí.
 * Všetky časy sú ISO UTC, deň sa určuje v pásme Europe/Prague.
 */

// ---------------------------------------------------------------------------
// Europe/Prague (CET/CEST podľa pravidiel EÚ: letný čas od poslednej nedele
// v marci 01:00 UTC do poslednej nedele v októbri 01:00 UTC).

function lastSundayUtcMs(year: number, monthIndex: number): number {
  const lastDay = new Date(Date.UTC(year, monthIndex + 1, 0));
  const day = lastDay.getUTCDate() - lastDay.getUTCDay();
  return Date.UTC(year, monthIndex, day, 1, 0, 0);
}

export function pragueOffsetMinutes(utcMs: number): number {
  const year = new Date(utcMs).getUTCFullYear();
  const summerStart = lastSundayUtcMs(year, 2);
  const summerEnd = lastSundayUtcMs(year, 9);
  return utcMs >= summerStart && utcMs < summerEnd ? 120 : 60;
}

function pragueParts(utcMs: number) {
  const local = new Date(utcMs + pragueOffsetMinutes(utcMs) * 60_000);
  return {
    year: local.getUTCFullYear(),
    month: local.getUTCMonth() + 1,
    day: local.getUTCDate(),
    hour: local.getUTCHours(),
    minute: local.getUTCMinutes(),
  };
}

function toMs(value: string | number | Date): number {
  if (typeof value === "number") return value;
  if (value instanceof Date) return value.getTime();
  return Date.parse(value);
}

export function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

/** ISO UTC orezané na sekundy (SharePoint DateTime milisekundy neukladá). */
export function isoNaSekundy(ms: number = Date.now()): string {
  return new Date(Math.floor(ms / 1000) * 1000).toISOString();
}

/** Pražský dátum YYYY-MM-DD */
export function pragueDateKey(value: string | number | Date): string {
  const p = pragueParts(toMs(value));
  return `${p.year}-${pad2(p.month)}-${pad2(p.day)}`;
}

/** Pražský čas H:mm (napr. 7:02) */
export function pragueTimeLabel(value: string | number | Date): string {
  const p = pragueParts(toMs(value));
  return `${p.hour}:${pad2(p.minute)}`;
}

/** UTC ms začiatku pražského dňa (polnoc miestneho času). */
export function pragueDayStartUtcMs(dateKey: string): number {
  const [y, m, d] = dateKey.split("-").map(Number);
  const localMidnightAsUtc = Date.UTC(y, m - 1, d);
  // Prechody času sú o 01:00 UTC, polnoc teda leží vždy pred prechodom v ten deň.
  const offset = pragueOffsetMinutes(localMidnightAsUtc - 120 * 60_000);
  return localMidnightAsUtc - offset * 60_000;
}

/** UTC ms pre pražský dátum a minútu dňa (0–1440). */
export function pragueLocalToUtcMs(dateKey: string, minutyDna: number): number {
  const [y, m, d] = dateKey.split("-").map(Number);
  const local = Date.UTC(y, m - 1, d) + minutyDna * 60_000;
  const leto = local - 120 * 60_000;
  return pragueOffsetMinutes(leto) === 120 ? leto : local - 60 * 60_000;
}

/** Minúta dňa v Prahe (napr. 8:30 → 510). */
export function pragueMinutyDna(value: string | number | Date): number {
  const p = pragueParts(toMs(value));
  return p.hour * 60 + p.minute;
}

/** Rozsah [od, do) mesiaca v UTC ISO pre server-side filter. */
export function pragueMonthRangeUtc(
  year: number,
  month: number,
): { od: string; do: string } {
  const next = month === 12 ? { y: year + 1, m: 1 } : { y: year, m: month + 1 };
  return {
    od: new Date(pragueDayStartUtcMs(`${year}-${pad2(month)}-01`)).toISOString(),
    do: new Date(
      pragueDayStartUtcMs(`${next.y}-${pad2(next.m)}-01`),
    ).toISOString(),
  };
}

/** Rozsah [od, do) jedného pražského dňa v UTC ISO. */
export function pragueDayRangeUtc(dateKey: string): { od: string; do: string } {
  const start = pragueDayStartUtcMs(dateKey);
  const nextKey = pragueDateKey(start + 36 * 3_600_000);
  return {
    od: new Date(start).toISOString(),
    do: new Date(pragueDayStartUtcMs(nextKey)).toISOString(),
  };
}

/** Rok a mesiac posunutý o `delta` mesiacov. */
export function shiftMonth(
  year: number,
  month: number,
  delta: number,
): { year: number; month: number } {
  const idx = year * 12 + (month - 1) + delta;
  return { year: Math.floor(idx / 12), month: (idx % 12) + 1 };
}

// ---------------------------------------------------------------------------
// Kalendár (dátumy YYYY-MM-DD, bez časových pásiem)

function keyFromUtc(d: Date): string {
  return `${d.getUTCFullYear()}-${pad2(d.getUTCMonth() + 1)}-${pad2(d.getUTCDate())}`;
}

export function utcFromKey(key: string): Date {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

export function pridajDni(key: string, dni: number): string {
  const d = utcFromKey(key);
  d.setUTCDate(d.getUTCDate() + dni);
  return keyFromUtc(d);
}
