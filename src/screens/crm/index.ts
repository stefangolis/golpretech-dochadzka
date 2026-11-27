import { cs } from "../../core/i18n/cs";
import type { ModulPopis } from "../../core/moduly/typy";
import { useStavDlazdiceCrm } from "../../hooks/useStavDlazdiceCrm";
import { CrmPristupGate } from "./CrmNavigator";

export const crmModul: ModulPopis = {
  id: "crm",
  nazov: cs.moduly.crm,
  route: "Crm",
  Navigator: CrmPristupGate,
  jeViditelny: (opr) => opr?.crm === true,
  useStavDlazdice: useStavDlazdiceCrm,
};
