import { formatDatumKratce, formatDenPlny } from "../i18n/datum";

/** Lokálny dátum ako YYYY-MM-DD */
export function toDateOnly(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function parseDateOnly(value: string): Date {
  const [y, m, d] = value.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function todayDateOnly(): string {
  return toDateOnly(new Date());
}

export function daysAgoDateOnly(days: number): string {
  const now = new Date();
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - days);
  return toDateOnly(d);
}

/** Dátum o N dní dopredu od dnes (0 = dnes) */
export function daysAheadDateOnly(days: number): string {
  const now = new Date();
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + days);
  return toDateOnly(d);
}

/** Nasledujúci kalendárny deň (YYYY-MM-DD) */
export function dayAfterDateOnly(dateOnly: string): string {
  const d = parseDateOnly(dateOnly);
  d.setDate(d.getDate() + 1);
  return toDateOnly(d);
}

/** Dátum posunutý o N kalendárnych dní (YYYY-MM-DD) */
export function addDaysDateOnly(dateOnly: string, days: number): string {
  const d = parseDateOnly(dateOnly);
  d.setDate(d.getDate() + days);
  return toDateOnly(d);
}

/** Počet kalendárnych dní vrátane krajných (Od–Do) */
export function inclusiveDayCount(od: string, doDate: string): number {
  const a = parseDateOnly(od).getTime();
  const b = parseDateOnly(doDate).getTime();
  return Math.round((b - a) / 86_400_000) + 1;
}

/** SharePoint DateTime stĺpec očakáva ISO reťazec s časom */
export function toSharePointDateTime(dateOnly: string): string {
  return `${dateOnly}T12:00:00Z`;
}

/** "St 14. 10. 2026" (cs-CZ) */
export function formatDateCs(dateOnly: string): string {
  return formatDenPlny(dateOnly);
}

/** Alias — dříve sk-SK, nyní cs-CZ. */
export const formatDateSk = formatDateCs;

/** Kompaktný dátum pre tlačidlá (napr. 22. 8.) */
export function formatDateShort(dateOnly: string): string {
  return formatDatumKratce(dateOnly);
}
