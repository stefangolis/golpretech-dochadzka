/** Druhy, stavy a limity žiadostí dochádzky; povolený rozsah dní podľa druhu. */
import { pridajDni } from "../../../../core/utils/pragueCas";
import { cs } from "../../i18n/cs";

export const ZIADOST_DRUHY = [
  "SluzobnaCesta",
  "HomeOffice",
  "SpatnaPritomnost",
  "Dovolenka",
  "NahradneVolno",
] as const;
export type ZiadostDruh = (typeof ZIADOST_DRUHY)[number];

export const ZIADOST_DRUH_LABEL: Record<ZiadostDruh, string> = cs.zadosti.druh;

export const ZIADOST_STAVY = ["Ziadost", "Schvalene", "Zamietnute", "Zrusene"] as const;
export type ZiadostStav = (typeof ZIADOST_STAVY)[number];

export const ZIADOST_STAV_LABEL: Record<ZiadostStav, string> = cs.zadosti.stav;

export const CAST_DNA = ["Cely", "Dopoludnie", "Popoludnie"] as const;
export type CastDna = (typeof CAST_DNA)[number];

export const CAST_DNA_LABEL: Record<CastDna, string> = cs.zadosti.castDna;

/** Služobná cesta a home office sa schvaľujú automaticky. */
export const AUTO_SCHVALENE_DRUHY: ReadonlySet<ZiadostDruh> = new Set([
  "SluzobnaCesta",
  "HomeOffice",
]);
export const SCHVALIL_AUTO = "auto";
/** Služobná cesta, home office a spätná prítomnosť: najviac toľko dní dozadu. */
export const SPATNY_ZAPIS_MAX_DNI = 40;
/** Služobná cesta a home office: najviac toľko dní dopredu. */
export const ZIADOST_DOPREDU_MAX_DNI = 90;
/** Dovolenka a náhradné voľno: najviac toľko dní dopredu (spätne nie). */
export const ABSENCIA_DOPREDU_MAX_DNI = 365;
export const MAX_DNI_ZIADOSTI = 31;
export const MAX_DNI_DOVOLENKY = 60;
export const PREDVOLENY_CAS_OD = 8 * 60;
export const PREDVOLENY_CAS_DO = 16 * 60 + 30;

export function ziadostDruhLabel(druh: string): string {
  return (ZIADOST_DRUH_LABEL as Record<string, string>)[druh] ?? druh;
}

export function ziadostStavLabel(stav: string): string {
  return (ZIADOST_STAV_LABEL as Record<string, string>)[stav] ?? stav;
}

export function jeAktivnaZiadost(stav: string): boolean {
  return stav === "Ziadost" || stav === "Schvalene";
}

// ---------------------------------------------------------------------------
// Povolený rozsah dní pre výber v kalendári

export type PovolenyRozsah = { min: string; max: string };

export function povolenyRozsah(druh: ZiadostDruh, dnes: string): PovolenyRozsah {
  switch (druh) {
    case "SluzobnaCesta":
    case "HomeOffice":
      return {
        min: pridajDni(dnes, -SPATNY_ZAPIS_MAX_DNI),
        max: pridajDni(dnes, ZIADOST_DOPREDU_MAX_DNI),
      };
    case "SpatnaPritomnost":
      return { min: pridajDni(dnes, -SPATNY_ZAPIS_MAX_DNI), max: dnes };
    case "Dovolenka":
    case "NahradneVolno":
      return { min: dnes, max: pridajDni(dnes, ABSENCIA_DOPREDU_MAX_DNI) };
  }
}

/** Dovolenka a náhradné voľno len v pracovné dni. */
export function lenPracovneDniDruhu(druh: ZiadostDruh): boolean {
  return druh === "Dovolenka" || druh === "NahradneVolno";
}

export function maxDniDruhu(druh: ZiadostDruh): number {
  return druh === "Dovolenka" ? MAX_DNI_DOVOLENKY : MAX_DNI_ZIADOSTI;
}
