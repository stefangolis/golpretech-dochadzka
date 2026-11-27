import type { ComponentType } from "react";
import type { MojeOpravnenia } from "../opravnenia/opravnenia";

/** Stav dlaždice v Hube: počas načítania spinner, inak jeden riadok textu na položku. */
export type StavDlazdice = {
  nacitava: boolean;
  riadky: string[];
};

export type ModulPopis = {
  id: string;
  nazov: string;
  /** Názov route v koreňovom stacku (musí ostať stabilný — používajú ho deep linky). */
  route: string;
  Navigator: ComponentType<object>;
  /** Viditeľnosť pre prihláseného; `opr` je undefined, kým sa oprávnenia načítavajú. */
  jeViditelny: (opr: MojeOpravnenia | undefined) => boolean;
  /** Hook volaný len pre viditeľnú dlaždicu. */
  useStavDlazdice?: () => StavDlazdice;
  /** Komponent vykreslený mimo navigácie po prihlásení (napr. NFC most). */
  GlobalnyKomponent?: ComponentType<object>;
};
