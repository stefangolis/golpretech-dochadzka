/** Pomocné funkcie formulára novej žiadosti (bez React Native). */
import { cs } from "../i18n/cs";
import {
  PREDVOLENY_CAS_DO,
  PREDVOLENY_CAS_OD,
  SPATNY_ZAPIS_MAX_DNI,
  ZIADOST_DOPREDU_MAX_DNI,
  formatCasHHMM,
  jeStatnySviatokCR,
  jeVikend,
  type ZiadostDruh,
} from "./dochadzkaZiadosti";

const T = cs.zadosti.nova;

export type CasyDna = { od: string; do: string };
export type NvDna = { celyDen: boolean; hodiny: string };

export const PREDVOLENE_CASY: CasyDna = {
  od: formatCasHHMM(PREDVOLENY_CAS_OD),
  do: formatCasHHMM(PREDVOLENY_CAS_DO),
};
export const PREDVOLENE_NV: NvDna = { celyDen: true, hodiny: "" };

export function popisDruhu(d: ZiadostDruh): string {
  if (d === "SluzobnaCesta" || d === "HomeOffice") {
    return T.popisAuto(SPATNY_ZAPIS_MAX_DNI, ZIADOST_DOPREDU_MAX_DNI);
  }
  if (d === "SpatnaPritomnost") return T.popisZpetna(SPATNY_ZAPIS_MAX_DNI);
  return T.popisNadrizeny;
}

export function poznamkaDna(datum: string): string {
  if (jeStatnySviatokCR(datum)) return T.svatek;
  if (jeVikend(datum)) return T.vikend;
  return "";
}

export function parseHodiny(text: string): number {
  return Number(text.trim().replace(",", "."));
}
