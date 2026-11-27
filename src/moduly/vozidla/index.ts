import { cs } from "../../core/i18n/cs";
import type { ModulPopis } from "../../core/moduly/typy";
import { useStavDlazdiceVozidla } from "../../hooks/useStavDlazdiceVozidla";
import { VozidlaNavigator } from "./VozidlaNavigator";

export const vozidlaModul: ModulPopis = {
  id: "vozidla",
  nazov: cs.moduly.vozidla,
  route: "Vozidla",
  Navigator: VozidlaNavigator,
  jeViditelny: () => true,
  useStavDlazdice: useStavDlazdiceVozidla,
};
