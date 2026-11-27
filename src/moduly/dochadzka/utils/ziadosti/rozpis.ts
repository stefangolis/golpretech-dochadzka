/**
 * Nová žiadosť → položky po dňoch (jedna položka v SharePointe = jeden deň):
 * kontrola vybraných dní, časov, dôvodu a prekrytia s existujúcimi žiadosťami.
 */
import { formatDatumKratce, formatDenKratce } from "../../../../core/i18n/datum";
import { pragueDateKey, pragueLocalToUtcMs } from "../../../../core/utils/pragueCas";
import { DEFAULT_DENNY_FOND_HOD } from "../../../../core/opravnenia/opravnenia";
import { cs } from "../../i18n/cs";
import { jePracovnyDen } from "./kalendarCR";
import {
  ABSENCIA_DOPREDU_MAX_DNI,
  SCHVALIL_AUTO,
  SPATNY_ZAPIS_MAX_DNI,
  ZIADOST_DOPREDU_MAX_DNI,
  ZIADOST_DRUH_LABEL,
  jeAktivnaZiadost,
  lenPracovneDniDruhu,
  maxDniDruhu,
  povolenyRozsah,
  ziadostDruhLabel,
  ziadostStavLabel,
  type CastDna,
  type ZiadostDruh,
  type ZiadostStav,
} from "./konstanty";
import { buildZiadostTitle, zoradeneJedinecne } from "./skupiny";

export function hodinyCastiDna(castDna: CastDna, dennyFondHod: number): number {
  return castDna === "Cely" ? dennyFondHod : dennyFondHod / 2;
}

/** Hodiny dovolenky: súčet za pracovné dni, celý deň = denný fond, pol dňa = polovica. */
export function hodinyDovolenky(dni: readonly DenDovolenky[], dennyFondHod: number): number {
  return dni
    .filter((d) => jePracovnyDen(d.datum))
    .reduce((s, d) => s + hodinyCastiDna(d.castDna, dennyFondHod), 0);
}

/** SC/HO: čas od–do; spätná prítomnosť: príchod–odchod. */
export type DenCasu = { datum: string; odMin: number; doMin: number };
export type DenDovolenky = { datum: string; castDna: CastDna };
export type DenNahradnehoVolna = { datum: string; celyDen: boolean; hodiny: number };

export type NovaZiadostVstup =
  | { druh: "SluzobnaCesta"; dni: DenCasu[]; poznamka?: string }
  | { druh: "HomeOffice"; dni: DenCasu[] }
  | { druh: "SpatnaPritomnost"; dni: DenCasu[]; dovod: string }
  | { druh: "Dovolenka"; dni: DenDovolenky[] }
  | { druh: "NahradneVolno"; dni: DenNahradnehoVolna[] };

export type ZiadostPolozkaNova = {
  title: string;
  druh: ZiadostDruh;
  /** ISO UTC */
  od: string;
  /** ISO UTC */
  do: string;
  castDna: CastDna | null;
  hodiny: number;
  poznamka: string;
  stav: ZiadostStav;
  schvalilEmail: string | null;
  schvalenieCas: string | null;
};

/** Existujúca žiadosť pre kontrolu prekrytia. */
export type ZiadostPreKontrolu = {
  druh: string;
  od: string;
  do: string;
  castDna?: string | null;
  stav: string;
};

export type RozpisKontext = {
  /** Dnešný pražský dátum */
  dnes: string;
  nowMs: number;
  dennyFondHod: number;
  skupinaId: string;
  existujuce: ZiadostPreKontrolu[];
};

function iso(ms: number): string {
  return new Date(ms).toISOString();
}

/** Od = 00:00, Do = 23:59 v Prahe (dovolenka, náhradné voľno). */
function celyDenIso(datum: string): { od: string; do: string } {
  return {
    od: iso(pragueLocalToUtcMs(datum, 0)),
    do: iso(pragueLocalToUtcMs(datum, 23 * 60 + 59)),
  };
}

/** Interval na kontrolu prekrytia; pol dňa dovolenky = 0–12 / 12–24 h. */
export function intervalPrekrytia(z: ZiadostPreKontrolu): [number, number] {
  const od = Date.parse(z.od);
  const doMs = Date.parse(z.do);
  if (z.druh === "Dovolenka" && (z.castDna === "Dopoludnie" || z.castDna === "Popoludnie")) {
    const datum = pragueDateKey(od);
    const poludnie = pragueLocalToUtcMs(datum, 12 * 60);
    return z.castDna === "Dopoludnie"
      ? [pragueLocalToUtcMs(datum, 0), poludnie]
      : [poludnie, pragueLocalToUtcMs(datum, 24 * 60)];
  }
  if (z.druh === "Dovolenka" || z.druh === "NahradneVolno") {
    const datum = pragueDateKey(od);
    return [pragueLocalToUtcMs(datum, 0), pragueLocalToUtcMs(datum, 24 * 60)];
  }
  return [od, doMs];
}

export function najdiPrekrytie(
  nove: ZiadostPreKontrolu[],
  existujuce: ZiadostPreKontrolu[],
): ZiadostPreKontrolu | null {
  const aktivne = existujuce.filter((e) => jeAktivnaZiadost(e.stav));
  for (const n of nove) {
    const [a, b] = intervalPrekrytia(n);
    for (const e of aktivne) {
      const [c, d] = intervalPrekrytia(e);
      if (a < d && c < b) return e;
    }
  }
  return null;
}

function popisPrekrytia(e: ZiadostPreKontrolu): string {
  return `${ziadostDruhLabel(e.druh)} ${formatDatumKratce(pragueDateKey(e.od))} (${ziadostStavLabel(e.stav).toLowerCase()})`;
}

/** Dni (pražské), na ktoré už existuje vlastná aktívna žiadosť — v kalendári sa nedajú vybrať. */
export function obsadeneDni(existujuce: readonly ZiadostPreKontrolu[]): Set<string> {
  const out = new Set<string>();
  for (const e of existujuce) {
    if (jeAktivnaZiadost(e.stav)) out.add(pragueDateKey(e.od));
  }
  return out;
}

export type RozpisVysledok =
  | { ok: true; polozky: ZiadostPolozkaNova[] }
  | { ok: false; chyba: string };

function chyba(text: string): RozpisVysledok {
  return { ok: false, chyba: text };
}

/**
 * Spoločné pravidlá výberu dní: aspoň jeden, bez duplicít, max. počet,
 * povolený rozsah podľa druhu (40 dní dozadu / 90 dopredu…), pri absenciách len pracovné dni.
 */
export function overVybraneDni(
  druh: ZiadostDruh,
  datumy: readonly string[],
  dnes: string,
): string | null {
  const ch = cs.zadosti.chyby;
  if (!datumy.length) return ch.vyberteDen;
  const videne = new Set<string>();
  for (const d of datumy) {
    if (videne.has(d)) return ch.denDvakrat(formatDatumKratce(d));
    videne.add(d);
  }
  const max = maxDniDruhu(druh);
  if (datumy.length > max) return ch.maxDni(max);
  const { min, max: maxDatum } = povolenyRozsah(druh, dnes);
  const label = ZIADOST_DRUH_LABEL[druh];
  for (const d of zoradeneJedinecne(datumy)) {
    if (d < min) {
      return lenPracovneDniDruhu(druh) ? ch.neZpetne(label) : ch.zpetneNejvys(label, SPATNY_ZAPIS_MAX_DNI);
    }
    if (d > maxDatum) {
      if (druh === "SpatnaPritomnost") return ch.zpetnaNeDoBudoucna;
      return ch.dopreduNejvys(
        label,
        lenPracovneDniDruhu(druh) ? ABSENCIA_DOPREDU_MAX_DNI : ZIADOST_DOPREDU_MAX_DNI,
      );
    }
    if (lenPracovneDniDruhu(druh) && !jePracovnyDen(d)) {
      return ch.nepracovniDen(formatDenKratce(d));
    }
  }
  return null;
}

function hodinyIntervalu(odMs: number, doMs: number): number {
  return Math.round(((doMs - odMs) / 3_600_000) * 100) / 100;
}

function zoradPodlaDatumu<T extends { datum: string }>(dni: readonly T[]): T[] {
  return [...dni].sort((a, b) => (a.datum < b.datum ? -1 : a.datum > b.datum ? 1 : 0));
}

function rozpisDni(
  vstup: { druh: "SluzobnaCesta" | "HomeOffice"; dni: DenCasu[] },
  poznamka: string,
  ctx: RozpisKontext,
): RozpisVysledok {
  const dni = zoradPodlaDatumu(vstup.dni);
  for (const d of dni) {
    if (d.doMin <= d.odMin) return chyba(cs.zadosti.chyby.casDoPozdeji(formatDatumKratce(d.datum)));
  }
  const title = buildZiadostTitle(vstup.druh, dni.map((d) => d.datum), ctx.skupinaId);
  const schvalenieCas = iso(ctx.nowMs);
  return {
    ok: true,
    polozky: dni.map((d) => {
      const od = pragueLocalToUtcMs(d.datum, d.odMin);
      const doMs = pragueLocalToUtcMs(d.datum, d.doMin);
      return {
        title,
        druh: vstup.druh,
        od: iso(od),
        do: iso(doMs),
        castDna: null,
        hodiny: hodinyIntervalu(od, doMs),
        poznamka,
        stav: "Schvalene",
        schvalilEmail: SCHVALIL_AUTO,
        schvalenieCas,
      };
    }),
  };
}

/**
 * Rozpíše novú žiadosť na položky po dňoch a overí pravidlá (rozsah, časy, dôvod, prekrytie).
 */
export function rozpisNovuZiadost(
  vstup: NovaZiadostVstup,
  ctx: RozpisKontext,
): RozpisVysledok {
  const fond = ctx.dennyFondHod > 0 ? ctx.dennyFondHod : DEFAULT_DENNY_FOND_HOD;
  const ch = cs.zadosti.chyby;
  const chybaDni = overVybraneDni(
    vstup.druh,
    vstup.dni.map((d) => d.datum),
    ctx.dnes,
  );
  if (chybaDni) return chyba(chybaDni);
  let vysledok: RozpisVysledok;

  switch (vstup.druh) {
    case "SluzobnaCesta":
      vysledok = rozpisDni(vstup, vstup.poznamka?.trim() ?? "", ctx);
      break;
    case "HomeOffice":
      vysledok = rozpisDni(vstup, "", ctx);
      break;
    case "SpatnaPritomnost": {
      const dovod = vstup.dovod.trim();
      if (!dovod) return chyba(ch.vyplnteDuvod);
      const dni = zoradPodlaDatumu(vstup.dni);
      const title = buildZiadostTitle(vstup.druh, dni.map((d) => d.datum), ctx.skupinaId);
      const polozky: ZiadostPolozkaNova[] = [];
      for (const d of dni) {
        const den = formatDatumKratce(d.datum);
        if (d.doMin <= d.odMin) return chyba(ch.odchodPozdeji(den));
        const od = pragueLocalToUtcMs(d.datum, d.odMin);
        const doMs = pragueLocalToUtcMs(d.datum, d.doMin);
        if (doMs > ctx.nowMs) return chyba(ch.odchodVBudoucnu(den));
        polozky.push({
          title,
          druh: vstup.druh,
          od: iso(od),
          do: iso(doMs),
          castDna: null,
          hodiny: hodinyIntervalu(od, doMs),
          poznamka: dovod,
          stav: "Ziadost",
          schvalilEmail: null,
          schvalenieCas: null,
        });
      }
      vysledok = { ok: true, polozky };
      break;
    }
    case "Dovolenka": {
      const dni = zoradPodlaDatumu(vstup.dni);
      const title = buildZiadostTitle(vstup.druh, dni.map((d) => d.datum), ctx.skupinaId);
      vysledok = {
        ok: true,
        polozky: dni.map((d) => ({
          title,
          druh: vstup.druh,
          ...celyDenIso(d.datum),
          castDna: d.castDna,
          hodiny: hodinyCastiDna(d.castDna, fond),
          poznamka: "",
          stav: "Ziadost",
          schvalilEmail: null,
          schvalenieCas: null,
        })),
      };
      break;
    }
    case "NahradneVolno": {
      const dni = zoradPodlaDatumu(vstup.dni);
      const title = buildZiadostTitle(vstup.druh, dni.map((d) => d.datum), ctx.skupinaId);
      const polozky: ZiadostPolozkaNova[] = [];
      for (const d of dni) {
        const hodiny = d.celyDen ? fond : d.hodiny;
        if (!(hodiny > 0) || hodiny > fond) {
          return chyba(ch.hodinyMezi(formatDatumKratce(d.datum), String(fond).replace(".", ",")));
        }
        polozky.push({
          title,
          druh: vstup.druh,
          ...celyDenIso(d.datum),
          castDna: d.celyDen ? "Cely" : null,
          hodiny,
          poznamka: "",
          stav: "Ziadost",
          schvalilEmail: null,
          schvalenieCas: null,
        });
      }
      vysledok = { ok: true, polozky };
      break;
    }
  }

  if (!vysledok.ok) return vysledok;
  const prekryva = najdiPrekrytie(vysledok.polozky, ctx.existujuce);
  if (prekryva) return chyba(ch.prekryv(popisPrekrytia(prekryva)));
  return vysledok;
}
