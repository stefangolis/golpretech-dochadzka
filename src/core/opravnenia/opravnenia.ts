/** DochadzkaOpravnenia — čisté vyhodnotenie (bez React Native závislostí). */
import { pragueDateKey } from "./dochadzkaVypocet";
import { DEFAULT_DENNY_FOND_HOD } from "./dochadzkaZiadosti";

export type OpravnenieZaznam = {
  email: string;
  zapisBezNalepky: boolean;
  nadriadenyEmail: string;
  jeHR: boolean;
  dennyFondHod: number;
  /** Zostatok dovolenky k StavKDatumu (h); null = nevyplnené */
  dovolenkaZostatokHod: number | null;
  /** Zostatok nadčasov k StavKDatumu (h); null = nevyplnené */
  prescasZostatokHod: number | null;
  /** YYYY-MM-DD; null = nevyplnené */
  stavKDatumu: string | null;
  /** Stĺpec Dochadzka: prázdne = Áno, len výslovné Nie vypne modul. */
  dochadzka: boolean;
  /** Stĺpec CRM: prázdne = Nie. */
  crm: boolean;
  crmRola: CrmRola;
  /** Meno obchodníka v Money (Employee.PrijmeniJmeno); prázdne = "" */
  moneyMeno: string;
};

export type CrmRola = "Obchodnik" | "Riaditel";

export type MojeOpravnenia = {
  zapisBezNalepky: boolean;
  /** null = nadriadený nie je nastavený (žiadosť sa nedá odoslať) */
  nadriadenyEmail: string | null;
  jeHR: boolean;
  dennyFondHod: number;
  /** HR alebo niekomu nadriadený (aj sám sebe) — vidí „Na schválenie“ */
  jeSchvalovatel: boolean;
  /** Má vlastný riadok v DochadzkaOpravnenia. */
  vSezname: boolean;
  /** Modul Docházka: v zozname a Dochadzka nie je Nie. */
  maDochadzku: boolean;
  dovolenkaZostatokHod: number | null;
  prescasZostatokHod: number | null;
  stavKDatumu: string | null;
  /** Modul CRM: v zozname a CRM = Áno. */
  crm: boolean;
  crmRola: CrmRola;
};

function fold(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/\s+/g, "");
}

/** Voľba Ano/Nie: len Ano/Áno/Yes/true/1 je áno; prázdne alebo iné = Nie. */
export function parseAnoNie(v: unknown): boolean {
  if (typeof v === "boolean") return v;
  if (v === 1) return true;
  if (typeof v !== "string") return false;
  return ["ano", "yes", "true", "1"].includes(fold(v));
}

/** Stĺpec Dochadzka: prázdne alebo chýbajúci stĺpec = Áno (spätná kompatibilita), len Nie/Ne/No/false = Nie. */
export function parseDochadzkaPovolena(v: unknown): boolean {
  if (typeof v === "boolean") return v;
  if (v === 0) return false;
  if (typeof v !== "string") return true;
  return !["nie", "ne", "no", "false", "0"].includes(fold(v));
}

/** CrmRola: Riaditel/Ředitel = Riaditel, prázdne alebo iné = Obchodnik. */
export function parseCrmRola(v: unknown): CrmRola {
  if (typeof v !== "string") return "Obchodnik";
  return ["riaditel", "reditel"].includes(fold(v)) ? "Riaditel" : "Obchodnik";
}

/** Číslo zo SharePointu ("7,5" aj 7.5); prázdne alebo neplatné = null. Záporné je povolené. */
export function parseCisloAleboNull(v: unknown): number | null {
  if (typeof v === "number") return Number.isFinite(v) ? v : null;
  if (typeof v !== "string" || !v.trim()) return null;
  const n = Number(v.trim().replace(/\s/g, "").replace(",", "."));
  return Number.isFinite(n) ? n : null;
}

/** DennyFondHod: prázdne, neplatné alebo ≤ 0 = 8 h. Akceptuje aj "7,5". */
export function parseDennyFond(v: unknown): number {
  const n = parseCisloAleboNull(v);
  return n !== null && n > 0 ? n : DEFAULT_DENNY_FOND_HOD;
}

/**
 * Stĺpec typu Dátum → YYYY-MM-DD. Dátum bez času (YYYY-MM-DD alebo polnoc UTC) sa berie
 * doslovne, dátum s časom podľa Europe/Prague.
 */
export function parseDatumKey(v: unknown): string | null {
  if (typeof v !== "string") return null;
  const s = v.trim();
  if (/^\d{4}-\d{2}-\d{2}(T00:00:00(\.0+)?Z)?$/.test(s)) return s.slice(0, 10);
  const ms = Date.parse(s);
  return Number.isFinite(ms) ? pragueDateKey(ms) : null;
}

function normEmail(s: string): string {
  return s.trim().toLowerCase();
}

/**
 * Prístup k modulu Docházka: riadok v DochadzkaOpravnenia s rovnakým e-mailom
 * (bez ohľadu na veľkosť písmen) a Dochadzka nie je Nie. Chýbajúci zoznam / e-mail = bez prístupu.
 */
export function maPristupKDochadzce(
  zaznamy: readonly OpravnenieZaznam[] | null | undefined,
  email: string | null | undefined,
): boolean {
  if (!zaznamy || !email?.trim()) return false;
  const ja = normEmail(email);
  return zaznamy.some((z) => normEmail(z.email) === ja && z.dochadzka);
}

export type CrmObchodnik = {
  email: string;
  /** MoneyMeno, inak e-mail */
  meno: string;
};

/**
 * Obchodníci pre filter riaditeľa: kto má MoneyMeno (sync mu priraďuje firmy)
 * alebo CRM = Áno s rolou Obchodnik. Zoradení podľa mena.
 */
export function crmObchodnici(zaznamy: readonly OpravnenieZaznam[]): CrmObchodnik[] {
  const out = new Map<string, CrmObchodnik>();
  for (const z of zaznamy) {
    const email = normEmail(z.email);
    const jeObchodnik = !!z.moneyMeno.trim() || (z.crm && z.crmRola === "Obchodnik");
    if (!email || !jeObchodnik || out.has(email)) continue;
    out.set(email, { email, meno: z.moneyMeno.trim() || email });
  }
  return [...out.values()].sort((a, b) => a.meno.localeCompare(b.meno, "cs"));
}

export function vyhodnotOpravnenia(
  zaznamy: OpravnenieZaznam[],
  email: string,
): MojeOpravnenia {
  const ja = normEmail(email);
  const moj = zaznamy.find((z) => normEmail(z.email) === ja);
  /** Aj sám sebe nadriadený (NadriadenyEmail = vlastný email) — schvaľuje si sám. */
  const jeNadriadeny = zaznamy.some((z) => normEmail(z.nadriadenyEmail) === ja);
  const jeHR = moj?.jeHR ?? false;
  return {
    zapisBezNalepky: moj?.zapisBezNalepky ?? false,
    nadriadenyEmail: moj?.nadriadenyEmail.trim() ? moj.nadriadenyEmail.trim() : null,
    jeHR,
    dennyFondHod: moj ? moj.dennyFondHod : DEFAULT_DENNY_FOND_HOD,
    jeSchvalovatel: jeHR || jeNadriadeny,
    vSezname: !!moj,
    maDochadzku: !!moj && moj.dochadzka,
    dovolenkaZostatokHod: moj?.dovolenkaZostatokHod ?? null,
    prescasZostatokHod: moj?.prescasZostatokHod ?? null,
    stavKDatumu: moj?.stavKDatumu ?? null,
    crm: !!moj && moj.crm,
    crmRola: moj?.crmRola ?? "Obchodnik",
  };
}
