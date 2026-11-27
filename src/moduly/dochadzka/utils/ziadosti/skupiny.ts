/**
 * Skupina žiadosti: viacdenná žiadosť drží skupinu v Title ("#id").
 * Zoskupenie položiek, oprávnenie rozhodnúť, zrušenie a popisy termínu.
 */
import { pocetDni } from "../../../../core/i18n/cs";
import { formatDatumKratce, formatDenKratce, formatRozsahDni } from "../../../../core/i18n/datum";
import { pragueDateKey, pragueMinutyDna } from "../../../../core/utils/pragueCas";
import { formatCasHHMM, formatHodiny } from "./casy";
import { CAST_DNA_LABEL, ZIADOST_DRUH_LABEL, jeAktivnaZiadost, type ZiadostDruh } from "./konstanty";

// ---------------------------------------------------------------------------
// Skupina v Title: "Dovolená 4.–9. 10. (4 dny) #<id>" (staršie: "<Druh> <od>–<do> #<id>")

export function novaSkupinaId(rand: () => number = Math.random): string {
  let s = "";
  while (s.length < 6) s += Math.floor(rand() * 36).toString(36);
  return s.slice(0, 6);
}

export function zoradeneJedinecne(datumy: readonly string[]): string[] {
  return [...new Set(datumy)].sort();
}

/** "4.–9. 10. (4 dny)" — prvý–posledný deň a počet vybraných dní. */
export function popisVybranychDni(datumy: readonly string[]): string {
  const dni = zoradeneJedinecne(datumy);
  if (!dni.length) return "";
  return `${formatRozsahDni(dni[0], dni[dni.length - 1])} (${pocetDni(dni.length)})`;
}

export function buildZiadostTitle(
  druh: ZiadostDruh,
  datumy: readonly string[],
  skupinaId: string,
): string {
  return `${ZIADOST_DRUH_LABEL[druh]} ${popisVybranychDni(datumy)} #${skupinaId}`;
}

export function parseSkupinaId(title: string): string | null {
  const m = /#([a-z0-9]+)\s*$/i.exec(title.trim());
  return m ? m[1].toLowerCase() : null;
}

// ---------------------------------------------------------------------------
// Zoskupenie a zrušenie

export type ZiadostZaznam = {
  id: string;
  title: string;
  zamestnanecEmail: string;
  druh: string;
  od: string;
  do: string;
  castDna: string;
  hodiny: number | null;
  poznamka: string;
  stav: string;
  schvalovatelEmail: string;
  schvalilEmail: string;
  schvalenieCas: string;
  dovodZamietnutia: string;
};

export type ZiadostSkupina<T extends ZiadostZaznam = ZiadostZaznam> = {
  key: string;
  druh: string;
  zamestnanecEmail: string;
  /** Najskorší Od (ISO) */
  od: string;
  /** Najneskorší Do (ISO) */
  do: string;
  stav: string;
  hodiny: number;
  poznamka: string;
  dovodZamietnutia: string;
  polozky: T[];
};

function spolocnyStav(stavy: string[]): string {
  if (stavy.every((s) => s === stavy[0])) return stavy[0] ?? "";
  if (stavy.includes("Ziadost")) return "Ziadost";
  if (stavy.includes("Schvalene")) return "Schvalene";
  return stavy[0] ?? "";
}

/** Položky s rovnakým #id v Title (a rovnakým zamestnancom) tvoria jednu žiadosť. */
export function zoskupZiadosti<T extends ZiadostZaznam>(polozky: T[]): ZiadostSkupina<T>[] {
  const map = new Map<string, T[]>();
  for (const p of polozky) {
    const sid = parseSkupinaId(p.title);
    const key = sid ? `${p.zamestnanecEmail.toLowerCase()}#${sid}` : `id:${p.id}`;
    const arr = map.get(key);
    if (arr) arr.push(p);
    else map.set(key, [p]);
  }
  const out: ZiadostSkupina<T>[] = [];
  for (const [key, arr] of map) {
    arr.sort((a, b) => Date.parse(a.od) - Date.parse(b.od));
    out.push({
      key,
      druh: arr[0].druh,
      zamestnanecEmail: arr[0].zamestnanecEmail,
      od: arr[0].od,
      do: arr.reduce((m, p) => (Date.parse(p.do) > Date.parse(m) ? p.do : m), arr[0].do),
      stav: spolocnyStav(arr.map((p) => p.stav)),
      hodiny: Math.round(arr.reduce((s, p) => s + (p.hodiny ?? 0), 0) * 100) / 100,
      poznamka: arr.find((p) => p.poznamka)?.poznamka ?? "",
      dovodZamietnutia: arr.find((p) => p.dovodZamietnutia)?.dovodZamietnutia ?? "",
      polozky: arr,
    });
  }
  return out.sort((a, b) => Date.parse(b.od) - Date.parse(a.od));
}

function normEmail(s: string): string {
  return s.trim().toLowerCase();
}

/**
 * Smie `email` schváliť/zamietnuť žiadosť? Vlastnú len vtedy, ak je sám sebe schvaľovateľom
 * (NadriadenyEmail = vlastný email). Cudziu schvaľovateľ zo SchvalovatelEmail alebo HR.
 */
export function smieRozhodnut(
  z: Pick<ZiadostZaznam, "zamestnanecEmail" | "schvalovatelEmail">,
  email: string,
  jeHR: boolean,
): boolean {
  const ja = normEmail(email);
  if (!ja) return false;
  const schvalovatel = normEmail(z.schvalovatelEmail);
  if (normEmail(z.zamestnanecEmail) === ja) return schvalovatel === ja;
  return jeHR || schvalovatel === ja;
}

/**
 * Deň žiadosti (ľubovoľný druh, stav Ziadost aj Schvalene) sa dá zrušiť, len kým nenastal —
 * jeho začiatok (Od) je ešte v budúcnosti.
 */
export function mozeZrusitDen(p: { od: string; stav: string }, nowMs: number): boolean {
  return jeAktivnaZiadost(p.stav) && Date.parse(p.od) > nowMs;
}

/** Rozdelí aktívne dni skupiny na tie, ktoré sa zrušia, a tie, ktoré ostanú platné. */
export function rozdelPreZrusenie<T extends { od: string; stav: string }>(
  polozky: readonly T[],
  nowMs: number,
): { zrusit: T[]; ostava: T[] } {
  const zrusit: T[] = [];
  const ostava: T[] = [];
  for (const p of polozky) {
    if (!jeAktivnaZiadost(p.stav)) continue;
    (mozeZrusitDen(p, nowMs) ? zrusit : ostava).push(p);
  }
  return { zrusit, ostava };
}

export function mozeZrusitSkupinu(
  s: { polozky: readonly { od: string; stav: string }[] },
  nowMs: number,
): boolean {
  return s.polozky.some((p) => mozeZrusitDen(p, nowMs));
}

const DRUHY_S_CASOM: ReadonlySet<string> = new Set([
  "SluzobnaCesta",
  "HomeOffice",
  "SpatnaPritomnost",
]);

/** "St 14. 10. 8:00–16:30" / "St 14. 10. dopoledne" / "St 14. 10. 4 h" / "St 14. 10." */
export function popisDnaZiadosti(p: {
  druh: string;
  od: string;
  do: string;
  castDna?: string | null;
  hodiny?: number | null;
}): string {
  const den = formatDenKratce(pragueDateKey(p.od));
  if (DRUHY_S_CASOM.has(p.druh)) {
    return `${den} ${formatCasHHMM(pragueMinutyDna(p.od))}–${formatCasHHMM(pragueMinutyDna(p.do))}`;
  }
  if (p.castDna === "Dopoludnie" || p.castDna === "Popoludnie") {
    return `${den} ${CAST_DNA_LABEL[p.castDna].toLowerCase()}`;
  }
  if (p.druh === "NahradneVolno" && p.castDna !== "Cely" && p.hodiny != null) {
    return `${den} ${formatHodiny(p.hodiny)}`;
  }
  return den;
}

/** "14. 10. 8:00–16:30" (jeden deň) / "4.–9. 10. (4 dny)" pre nadpis skupiny. */
export function popisTerminu(s: {
  druh: string;
  od: string;
  do: string;
  polozky: readonly { od: string }[];
}): string {
  const dni = s.polozky.map((p) => pragueDateKey(p.od));
  const jedinecne = zoradeneJedinecne(dni.length ? dni : [pragueDateKey(s.od)]);
  if (jedinecne.length === 1) {
    const den = formatDatumKratce(jedinecne[0]);
    return DRUHY_S_CASOM.has(s.druh)
      ? `${den} ${formatCasHHMM(pragueMinutyDna(s.od))}–${formatCasHHMM(pragueMinutyDna(s.do))}`
      : den;
  }
  return popisVybranychDni(jedinecne);
}
