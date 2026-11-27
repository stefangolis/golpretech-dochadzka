import { cs } from "./i18n/cs";
import type { ModulPopis } from "../../core/moduly/typy";
import { useStavDlazdiceDochadzka } from "./hooks/useStavDlazdice";
import { DochadzkaPristupGate } from "./screens/DochadzkaNavigator";
import { DochadzkaNfcBridge } from "./screens/DochadzkaNfcBridge";

export const dochadzkaModul: ModulPopis = {
  id: "dochadzka",
  nazov: cs.moduly.dochazka,
  /** Route používa NFC deep link golpretechdochadzka://dochadzka (DochadzkaNfcBridge). */
  route: "Dochadzka",
  Navigator: DochadzkaPristupGate,
  jeViditelny: (opr) => opr?.maDochadzku === true,
  useStavDlazdice: useStavDlazdiceDochadzka,
  GlobalnyKomponent: DochadzkaNfcBridge,
};
