/**
 * CRM – čisté funkcie (bez React Native): typy záznamov, parsovanie polí zo SharePointu,
 * skladanie $filter pre Graph a formátovanie súm a dátumov.
 * Zoznamy plní golpretech-money-s5-sync; appka ich len číta.
 */
import { formatDatumPlny } from "../i18n/datum";
import type { CrmRola } from "./dochadzkaOpravnenia";
import { pragueDateKey } from "./dochadzkaVypocet";
import { pridajDni } from "./dochadzkaZiadosti";

export type CrmFirma = {
  id: string;
  moneyId: string;
  nazov: string;
  ico: string;
  dic: string;
  ulice: string;
  mesto: string;
  psc: string;
  stat: string;
  gpsLat: number | null;
  gpsLon: number | null;
  email: string;
  telefon: string;
  obchodnikMeno: string;
  obchodnikEmail: string;
  /** YYYY-MM-DD alebo null */
  posledneRokovanie: string | null;
  obratRokCZK: number;
  neuhradenePoSplatnostiCZK: number;
  pocetOtvorenychObjednavok: number;
  pocetOtvorenychPonuk: number;
};

type DokladZaklad = {
  id: string;
  moneyId: string;
  cislo: string;
  popis: string;
  sumaBezDph: number;
  mena: string;
  datumVystavenia: string | null;
};

export type CrmPonuka = DokladZaklad & {
  platnostDo: string | null;
  stav: string;
};

export type CrmObjednavka = DokladZaklad & {
  datumDodania: string | null;
  poznamkaExpedicie: string;
  stav: string;
};

export type CrmPolozka = {
  id: string;
  nazov: string;
  katalog: string;
  mnozstvi: number;
  mnozstviZostava: number;
  jednotka: string;
  celkovaCena: number;
  poradie: number;
};

export type CrmFaktura = DokladZaklad & {
  datumSplatnosti: string | null;
  datumUhrady: string | null;
  zostavaUhradit: number;
  stav: string;
};

export const FIRMY_STRANA = 30;
export const BEZ_KONTAKTU_DNI = 90;

export const OTVORENE_OBJEDNAVKY = ["Otvorena", "CiastocneVybavena"] as const;
export const NEUHRADENE_FAKTURY = ["Neuhradena", "CiastocneUhradena", "PoSplatnosti"] as const;

// ---------------------------------------------------------------------------
// Parsovanie polí
// ---------------------------------------------------------------------------

type Fields = Record<string, unknown>;

function str(f: Fields, k: string): string {
  const v = f[k];
  if (typeof v === "string") return v.trim();
  if (typeof v === "number" && Number.isFinite(v)) return String(v);
  return "";
}

function cislo(f: Fields, k: string): number {
  const v = f[k];
  const n = typeof v === "number" ? v : typeof v === "string" ? Number(v.replace(",", ".")) : NaN;
  return Number.isFinite(n) ? n : 0;
}

function cisloAleboNull(f: Fields, k: string): number | null {
  const v = f[k];
  if (v === null || v === undefined || v === "") return null;
  const n = cislo(f, k);
  return n === 0 ? null : n;
}

/** Dátum zo SharePointu (ISO, uložený o 12:00 UTC) → pražský YYYY-MM-DD. */
export function spDatumKey(v: unknown): string | null {
  if (typeof v !== "string" || !v.trim()) return null;
  const ms = Date.parse(v);
  if (!Number.isFinite(ms)) return null;
  return pragueDateKey(ms);
}

function dokladZaklad(id: string, f: Fields): DokladZaklad {
  return {
    id,
    moneyId: str(f, "MoneyId"),
    cislo: str(f, "Title"),
    popis: str(f, "Popis"),
    sumaBezDph: cislo(f, "SumaBezDph"),
    mena: str(f, "Mena") || "CZK",
    datumVystavenia: spDatumKey(f.DatumVystavenia),
  };
}

export function parseFirma(id: string, f: Fields): CrmFirma {
  return {
    id,
    moneyId: str(f, "MoneyId"),
    nazov: str(f, "Title"),
    ico: str(f, "ICO"),
    dic: str(f, "DIC"),
    ulice: str(f, "Ulice"),
    mesto: str(f, "Mesto"),
    psc: str(f, "PSC"),
    stat: str(f, "Stat"),
    gpsLat: cisloAleboNull(f, "GpsLat"),
    gpsLon: cisloAleboNull(f, "GpsLon"),
    email: str(f, "Email"),
    telefon: str(f, "Telefon"),
    obchodnikMeno: str(f, "ObchodnikMeno"),
    obchodnikEmail: str(f, "ObchodnikEmail").toLowerCase(),
    posledneRokovanie: spDatumKey(f.PosledneRokovanie),
    obratRokCZK: cislo(f, "ObratRokCZK"),
    neuhradenePoSplatnostiCZK: cislo(f, "NeuhradenePoSplatnostiCZK"),
    pocetOtvorenychObjednavok: cislo(f, "PocetOtvorenychObjednavok"),
    pocetOtvorenychPonuk: cislo(f, "PocetOtvorenychPonuk"),
  };
}

export function parsePonuka(id: string, f: Fields): CrmPonuka {
  return {
    ...dokladZaklad(id, f),
    platnostDo: spDatumKey(f.PlatnostDo),
    stav: str(f, "StavVybavenia"),
  };
}

export function parseObjednavka(id: string, f: Fields): CrmObjednavka {
  return {
    ...dokladZaklad(id, f),
    datumDodania: spDatumKey(f.DatumDodania),
    poznamkaExpedicie: str(f, "PoznamkaExpedicie"),
    stav: str(f, "StavVybavenia"),
  };
}

export function parsePolozka(id: string, f: Fields): CrmPolozka {
  return {
    id,
    nazov: str(f, "Title"),
    katalog: str(f, "Katalog"),
    mnozstvi: cislo(f, "Mnozstvi"),
    mnozstviZostava: cislo(f, "MnozstviZostava"),
    jednotka: str(f, "Jednotka"),
    celkovaCena: cislo(f, "CelkovaCena"),
    poradie: cislo(f, "Poradie"),
  };
}

export function parseFaktura(id: string, f: Fields): CrmFaktura {
  return {
    ...dokladZaklad(id, f),
    datumSplatnosti: spDatumKey(f.DatumSplatnosti),
    datumUhrady: spDatumKey(f.DatumUhrady),
    zostavaUhradit: cislo(f, "ZostavaUhradit"),
    stav: str(f, "StavUhrady"),
  };
}

// ---------------------------------------------------------------------------
// Filtre pre Graph ($filter na indexovaných stĺpcoch)
// ---------------------------------------------------------------------------

function q(v: string): string {
  return `'${v.replace(/'/g, "''")}'`;
}

function alebo(casti: string[]): string {
  return casti.length === 1 ? casti[0]! : `(${casti.join(" or ")})`;
}

/** Rovnaká normalizácia ako HledaniNazev/HledaniMesto v syncu: malé písmená bez diakritiky. */
export function hledaniKey(v: string): string {
  return v
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

/** Komu patria zobrazené firmy. Obchodník má vždy len "moje". */
export type CrmRozsah =
  | { typ: "moje" }
  | { typ: "vsetci" }
  | { typ: "bezObchodnika" }
  | { typ: "obchodnik"; email: string };

export type FirmyFilter = {
  rola: CrmRola;
  mojEmail: string;
  rozsah: CrmRozsah;
  poSplatnosti: boolean;
  bezKontaktu: boolean;
  hladanie: string;
};

/** Obchodník nesmie vidieť cudzie firmy bez ohľadu na zvolený rozsah. */
export function efektivnyRozsah(rola: CrmRola, rozsah: CrmRozsah): CrmRozsah {
  return rola === "Riaditel" ? rozsah : { typ: "moje" };
}

/** Podmienka viditeľnosti podľa ObchodnikEmail; null = bez obmedzenia (riaditeľ, všetci). */
export function filterViditelnosti(
  rola: CrmRola,
  mojEmail: string,
  rozsah: CrmRozsah = { typ: "moje" },
): string | null {
  const r = efektivnyRozsah(rola, rozsah);
  switch (r.typ) {
    case "moje":
      return `fields/ObchodnikEmail eq ${q(mojEmail.trim().toLowerCase())}`;
    case "obchodnik":
      return `fields/ObchodnikEmail eq ${q(r.email.trim().toLowerCase())}`;
    case "bezObchodnika":
      return "fields/ObchodnikEmail eq null";
    case "vsetci":
      return null;
  }
}

/** Hranica pre „Bez kontaktu 90+": posledné rokovanie pred týmto dňom (YYYY-MM-DD). */
export function hranicaBezKontaktu(dnesKey: string): string {
  return pridajDni(dnesKey, -BEZ_KONTAKTU_DNI);
}

export function buildFirmyQuery(
  f: FirmyFilter,
  dnesKey: string,
): { filter: string; orderby: string } {
  const casti = ["fields/StavZaznamu eq 'Aktivna'"];
  const vid = filterViditelnosti(f.rola, f.mojEmail, f.rozsah);
  if (vid) casti.push(vid);
  if (f.poSplatnosti) casti.push("fields/NeuhradenePoSplatnostiCZK gt 0");
  if (f.bezKontaktu) {
    casti.push(
      alebo([
        `fields/PosledneRokovanie lt ${q(`${hranicaBezKontaktu(dnesKey)}T00:00:00Z`)}`,
        "fields/PosledneRokovanie eq null",
      ]),
    );
  }
  const hladanie = hledaniKey(f.hladanie);
  if (hladanie) {
    const hladanieIco = f.hladanie.replace(/\s+/g, "");
    casti.push(
      alebo([
        `startswith(fields/HledaniNazev,${q(hladanie)})`,
        `startswith(fields/HledaniMesto,${q(hladanie)})`,
        ...(/^\d+$/.test(hladanieIco) ? [`startswith(fields/ICO,${q(hladanieIco)})`] : []),
      ]),
    );
  }
  const orderby = f.poSplatnosti
    ? "fields/NeuhradenePoSplatnostiCZK desc"
    : "fields/Title asc";
  return { filter: casti.join(" and "), orderby };
}

function sViditelnostou(podmienka: string, rola: CrmRola, mojEmail: string): string[] {
  const vid = rola === "Riaditel" ? null : filterViditelnosti(rola, mojEmail);
  return vid ? [podmienka, vid] : [podmienka];
}

/** Jedna firma podľa MoneyId; obchodník len svoju. */
export function buildFirmaFilter(moneyId: string, rola: CrmRola, mojEmail: string): string {
  return sViditelnostou(`fields/MoneyId eq ${q(moneyId)}`, rola, mojEmail).join(" and ");
}

/** Doklady jednej firmy; obchodník navyše len so svojím ObchodnikEmail. */
export function buildDokladyFilter(
  firmaMoneyId: string,
  rola: CrmRola,
  mojEmail: string,
  stavy?: { stlpec: string; hodnoty: readonly string[] },
): string {
  const casti = sViditelnostou(`fields/FirmaMoneyId eq ${q(firmaMoneyId)}`, rola, mojEmail);
  if (stavy?.hodnoty.length) {
    casti.push(alebo(stavy.hodnoty.map((h) => `fields/${stavy.stlpec} eq ${q(h)}`)));
  }
  return casti.join(" and ");
}

export function buildPolozkyFilter(objednavkaMoneyId: string): string {
  return `fields/ObjednavkaMoneyId eq ${q(objednavkaMoneyId)}`;
}

// ---------------------------------------------------------------------------
// Zoradenie
// ---------------------------------------------------------------------------

function podlaDatumuZostupne<T extends { datumVystavenia: string | null }>(a: T, b: T): number {
  return (b.datumVystavenia ?? "").localeCompare(a.datumVystavenia ?? "");
}

/** Spojí dva výsledky (otvorené + posledné) bez duplicít. */
export function zlucBezDuplicit<T extends { id: string }>(...zoznamy: T[][]): T[] {
  const out = new Map<string, T>();
  for (const z of zoznamy) for (const x of z) if (!out.has(x.id)) out.set(x.id, x);
  return [...out.values()];
}

export function jeNeuhradena(f: CrmFaktura): boolean {
  return (NEUHRADENE_FAKTURY as readonly string[]).includes(f.stav);
}

export function jeOtvorenaObjednavka(o: CrmObjednavka): boolean {
  return (OTVORENE_OBJEDNAVKY as readonly string[]).includes(o.stav);
}

/** Neuhradené hore (podľa splatnosti od najstaršej), potom ostatné od najnovšej. */
export function zoradFaktury(faktury: CrmFaktura[]): CrmFaktura[] {
  const neuhradene = faktury
    .filter(jeNeuhradena)
    .sort((a, b) => (a.datumSplatnosti ?? "").localeCompare(b.datumSplatnosti ?? ""));
  const ostatne = faktury.filter((f) => !jeNeuhradena(f)).sort(podlaDatumuZostupne);
  return [...neuhradene, ...ostatne];
}

/** Otvorené hore (podľa termínu dodania), potom ostatné od najnovšej. */
export function zoradObjednavky(objednavky: CrmObjednavka[]): CrmObjednavka[] {
  const otvorene = objednavky
    .filter(jeOtvorenaObjednavka)
    .sort((a, b) => (a.datumDodania ?? "9999").localeCompare(b.datumDodania ?? "9999"));
  const ostatne = objednavky.filter((o) => !jeOtvorenaObjednavka(o)).sort(podlaDatumuZostupne);
  return [...otvorene, ...ostatne];
}

export function zoradPonuky(ponuky: CrmPonuka[]): CrmPonuka[] {
  return [...ponuky].sort(podlaDatumuZostupne);
}

export function sumaPonuk(ponuky: readonly CrmPonuka[]): { suma: number; mena: string }[] {
  const podlaMeny = new Map<string, number>();
  for (const p of ponuky) podlaMeny.set(p.mena, (podlaMeny.get(p.mena) ?? 0) + p.sumaBezDph);
  return [...podlaMeny.entries()]
    .map(([mena, suma]) => ({ mena, suma }))
    .sort((a, b) => (a.mena === "CZK" ? -1 : b.mena === "CZK" ? 1 : a.mena.localeCompare(b.mena)));
}

// ---------------------------------------------------------------------------
// Formátovanie
// ---------------------------------------------------------------------------

const NBSP = "\u00A0";

function tisice(celeCislo: string): string {
  return celeCislo.replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
}

/** "12 345 Kč", "1 234,50 EUR"; celé sumy bez desatinných miest. */
export function formatCastka(suma: number, mena = "CZK"): string {
  const zaokruhlena = Math.round(suma * 100) / 100;
  const zaporna = zaokruhlena < 0;
  const abs = Math.abs(zaokruhlena);
  const cele = Math.trunc(abs);
  const centy = Math.round((abs - cele) * 100);
  const text = centy
    ? `${tisice(String(cele))},${String(centy).padStart(2, "0")}`
    : tisice(String(cele));
  const kod = mena.trim().toUpperCase() || "CZK";
  return `${zaporna ? "−" : ""}${text}${NBSP}${kod === "CZK" ? "Kč" : kod}`;
}

/** "12. 10. 2026"; null → "" */
export function formatDatumCrm(key: string | null): string {
  return key ? formatDatumPlny(key) : "";
}

export function jePoPlatnosti(platnostDo: string | null, dnesKey: string): boolean {
  return !!platnostDo && platnostDo < dnesKey;
}

export function jeBezKontaktu(posledneRokovanie: string | null, dnesKey: string): boolean {
  return !posledneRokovanie || posledneRokovanie < hranicaBezKontaktu(dnesKey);
}

// ---------------------------------------------------------------------------
// Odkazy (Volat / E-mail / Navigovat)
// ---------------------------------------------------------------------------

export function telefonUrl(telefon: string): string | null {
  const cislo = telefon.replace(/[^\d+]/g, "");
  return cislo.length >= 3 ? `tel:${cislo}` : null;
}

export function emailUrl(email: string): string | null {
  const e = email.split(/[;,\s]+/).find((x) => x.includes("@"));
  return e ? `mailto:${e}` : null;
}

export function adresaFirmy(f: Pick<CrmFirma, "ulice" | "mesto" | "psc" | "stat">): string {
  const mesto = [f.psc, f.mesto].filter(Boolean).join(" ");
  return [f.ulice, mesto, f.stat].filter(Boolean).join(", ");
}

/** Google Maps navigácia (funguje na Androide aj iOS); GPS má prednosť pred adresou. */
export function navigaciaUrl(
  f: Pick<CrmFirma, "gpsLat" | "gpsLon" | "ulice" | "mesto" | "psc" | "stat">,
): string | null {
  if (f.gpsLat !== null && f.gpsLon !== null) {
    return `https://www.google.com/maps/dir/?api=1&destination=${f.gpsLat},${f.gpsLon}`;
  }
  if (!f.ulice && !f.mesto) return null;
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(adresaFirmy(f))}`;
}
