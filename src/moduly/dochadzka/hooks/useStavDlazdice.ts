import { useMemo } from "react";
import { cs } from "../i18n/cs";
import type { StavDlazdice } from "../../../core/moduly/typy";
import { pragueTimeLabel } from "../../../core/utils/pragueCas";
import { vypocitajDen } from "../utils/dochadzkaVypocet";
import { useDochadzkaDnes } from "./useDochadzka";
import { useNaSchvalenie } from "./useDochadzkaZiadosti";

const T = cs.dlazdica;

export function useStavDlazdiceDochadzka(): StavDlazdice {
  const dochadzka = useDochadzkaDnes();
  const naSchvalenie = useNaSchvalenie();

  const dochadzkaStatus = useMemo(() => {
    if (dochadzka.server.isLoading) return cs.spolecne.nacitam;
    const den = vypocitajDen(dochadzka.udalosti, dochadzka.dnes);
    const stav =
      den.stav === "v_praci" && den.vPraciOd
        ? cs.dochazka.dnes.vPraciOd(pragueTimeLabel(den.vPraciOd))
        : cs.dochazka.dnes.mimoPraci;
    return dochadzka.vofronte ? T.veFronte(stav, dochadzka.vofronte) : stav;
  }, [dochadzka.dnes, dochadzka.server.isLoading, dochadzka.udalosti, dochadzka.vofronte]);

  const riadky = [dochadzkaStatus];
  if (naSchvalenie.pocet > 0) {
    riadky.push(cs.dochazka.dnes.keSchvaleni(naSchvalenie.pocet));
  }
  return { nacitava: false, riadky };
}
