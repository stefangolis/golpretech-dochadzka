import { cs } from "../../core/i18n/cs";
import type { ModulPopis } from "../../core/moduly/typy";
import { useStavDlazdiceOdvod } from "../../hooks/useStavDlazdiceOdvod";
import { HomeScreen } from "../HomeScreen";

export const odvodModul: ModulPopis = {
  id: "odvod",
  nazov: cs.moduly.odvod,
  route: "Home",
  Navigator: HomeScreen,
  jeViditelny: () => true,
  useStavDlazdice: useStavDlazdiceOdvod,
};
