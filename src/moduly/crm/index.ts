import { cs } from "./i18n/cs";
import type { ModulPopis } from "../../core/moduly/typy";
import { useStavDlazdiceCrm } from "./hooks/useStavDlazdice";
import { CrmPristupGate } from "./screens/CrmNavigator";

export const crmModul: ModulPopis = {
  id: "crm",
  nazov: cs.moduly.crm,
  route: "Crm",
  Navigator: CrmPristupGate,
  jeViditelny: (opr) => opr?.crm === true,
  useStavDlazdice: useStavDlazdiceCrm,
};
