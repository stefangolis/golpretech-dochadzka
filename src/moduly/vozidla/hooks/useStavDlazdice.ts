import { useMemo } from "react";
import { cs } from "../i18n/cs";
import type { StavDlazdice } from "../../../core/moduly/typy";
import { todayDateOnly } from "../../../core/utils/dates";
import { hubVozidlaStatusText } from "../utils/rezervacie";
import { useMojeRezervacie, useVozidla } from "./useVozidla";

export function useStavDlazdiceVozidla(): StavDlazdice {
  const mojeRezervacieQuery = useMojeRezervacie();
  const vozidlaQuery = useVozidla();
  const today = todayDateOnly();

  const vozidlaStatus = useMemo(() => {
    if (mojeRezervacieQuery.isLoading || vozidlaQuery.isLoading) {
      return cs.spolecne.nacitam;
    }
    const bySpz = new Map(
      (vozidlaQuery.data ?? []).map((v) => [v.spz.trim().toLowerCase(), v.nazov]),
    );
    return hubVozidlaStatusText(
      mojeRezervacieQuery.data ?? [],
      today,
      (spz) => bySpz.get(spz.trim().toLowerCase()) ?? spz,
    );
  }, [mojeRezervacieQuery.data, mojeRezervacieQuery.isLoading, today, vozidlaQuery.data, vozidlaQuery.isLoading]);

  return { nacitava: false, riadky: [vozidlaStatus] };
}
