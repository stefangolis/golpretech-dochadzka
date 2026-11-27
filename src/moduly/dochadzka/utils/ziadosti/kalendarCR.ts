/** Kalendár (dátumy YYYY-MM-DD, bez časových pásiem): víkendy, štátne sviatky ČR, pracovné dni. */
import { pad2, pridajDni, utcFromKey } from "../../../../core/utils/pragueCas";

/** Všetky dni od–do vrátane (prázdne pole, ak od > do). */
export function dniVRozsahu(od: string, doKey: string): string[] {
  const out: string[] = [];
  for (let k = od; k <= doKey && out.length < 400; k = pridajDni(k, 1)) out.push(k);
  return out;
}

/** Veľkonočná nedeľa (gregoriánsky kalendár, anonymný algoritmus). */
export function velkonocnaNedela(year: number): string {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return `${year}-${pad2(month)}-${pad2(day)}`;
}

const sviatkyCache = new Map<number, ReadonlySet<string>>();

/** Štátne sviatky a dni pracovného pokoja v ČR vrátane Veľkého piatku a Veľkonočného pondelka. */
export function statneSviatkyCR(year: number): ReadonlySet<string> {
  const cached = sviatkyCache.get(year);
  if (cached) return cached;
  const nedela = velkonocnaNedela(year);
  const pevne = [
    "01-01",
    "05-01",
    "05-08",
    "07-05",
    "07-06",
    "09-28",
    "10-28",
    "11-17",
    "12-24",
    "12-25",
    "12-26",
  ].map((md) => `${year}-${md}`);
  const set = new Set([...pevne, pridajDni(nedela, -2), pridajDni(nedela, 1)]);
  sviatkyCache.set(year, set);
  return set;
}

export function jeStatnySviatokCR(key: string): boolean {
  return statneSviatkyCR(Number(key.slice(0, 4))).has(key);
}

export function jeVikend(key: string): boolean {
  const dow = utcFromKey(key).getUTCDay();
  return dow === 0 || dow === 6;
}

export function jePracovnyDen(key: string): boolean {
  return !jeVikend(key) && !jeStatnySviatokCR(key);
}

export function pracovneDni(od: string, doKey: string): string[] {
  return dniVRozsahu(od, doKey).filter(jePracovnyDen);
}
