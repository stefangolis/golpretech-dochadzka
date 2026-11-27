import type { ModulPopis } from "../core/moduly/typy";
import { crmModul } from "../moduly/crm";
import { dochadzkaModul } from "../moduly/dochadzka";
import { odvodModul } from "../moduly/odvod";
import { vozidlaModul } from "../moduly/vozidla";
import { PREPINACE_MODULOV, zapnuteModuly } from "./prepinace";

/** Poradie = poradie dlaždíc v Hube. */
export const MODULY: readonly ModulPopis[] = zapnuteModuly(
  [odvodModul, vozidlaModul, dochadzkaModul, crmModul],
  PREPINACE_MODULOV,
);
