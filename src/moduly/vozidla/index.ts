import { cs } from "./i18n/cs";
import type { ModulPopis } from "../../core/moduly/typy";
import { useStavDlazdiceVozidla } from "./hooks/useStavDlazdice";
import { VozidlaNavigator } from "./screens/VozidlaNavigator";

export const vozidlaModul: ModulPopis = {
  id: "vozidla",
  nazov: cs.moduly.vozidla,
  route: "Vozidla",
  Navigator: VozidlaNavigator,
  jeViditelny: () => true,
  useStavDlazdice: useStavDlazdiceVozidla,
};
