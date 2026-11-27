import { cs } from "./i18n/cs";
import type { ModulPopis } from "../../core/moduly/typy";
import { useStavDlazdiceOdvod } from "./hooks/useStavDlazdice";
import { HomeScreen } from "./screens/HomeScreen";

export const odvodModul: ModulPopis = {
  id: "odvod",
  nazov: cs.moduly.odvod,
  route: "Home",
  Navigator: HomeScreen,
  jeViditelny: () => true,
  useStavDlazdice: useStavDlazdiceOdvod,
};
