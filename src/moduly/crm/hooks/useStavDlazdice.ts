import { cs } from "../i18n/cs";
import type { StavDlazdice } from "../../../core/moduly/typy";

export function useStavDlazdiceCrm(): StavDlazdice {
  return { nacitava: false, riadky: [cs.dlazdica.crmPopis] };
}
