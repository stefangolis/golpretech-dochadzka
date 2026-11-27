/** Čas H:MM a hodiny. */
import { pad2 } from "../../../../core/utils/pragueCas";

/** "8:00", "08:30", "8.30", "830" → minúty dňa; neplatné → null. */
export function parseCasHHMM(raw: string): number | null {
  const s = raw.trim().replace(".", ":");
  let h: number;
  let m: number;
  const match = /^(\d{1,2}):(\d{2})$/.exec(s);
  if (match) {
    h = Number(match[1]);
    m = Number(match[2]);
  } else if (/^\d{3,4}$/.test(s)) {
    h = Number(s.slice(0, s.length - 2));
    m = Number(s.slice(-2));
  } else if (/^\d{1,2}$/.test(s)) {
    h = Number(s);
    m = 0;
  } else {
    return null;
  }
  if (h > 24 || m > 59 || (h === 24 && m > 0)) return null;
  return h * 60 + m;
}

export function formatCasHHMM(min: number): string {
  return `${Math.floor(min / 60)}:${pad2(min % 60)}`;
}

export function formatHodiny(h: number): string {
  const r = Math.round(h * 100) / 100;
  return `${String(r).replace(".", ",")} h`;
}
