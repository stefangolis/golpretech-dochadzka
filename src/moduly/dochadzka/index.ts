import { cs } from "../../core/i18n/cs";
import type { ModulPopis } from "../../core/moduly/typy";
import { useStavDlazdiceDochadzka } from "../../hooks/useStavDlazdiceDochadzka";
import { DochadzkaPristupGate } from "./DochadzkaNavigator";
import { DochadzkaNfcBridge } from "./DochadzkaNfcBridge";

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
