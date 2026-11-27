import type { ModulPopis } from "../core/moduly/typy";
import { crmModul } from "../screens/crm";
import { dochadzkaModul } from "../screens/dochadzka";
import { odvodModul } from "../screens/odvod";
import { vozidlaModul } from "../screens/vozidla";
import { PREPINACE_MODULOV, zapnuteModuly } from "./prepinace";

/** Poradie = poradie dlaždíc v Hube. */
export const MODULY: readonly ModulPopis[] = zapnuteModuly(
  [odvodModul, vozidlaModul, dochadzkaModul, crmModul],
  PREPINACE_MODULOV,
);
