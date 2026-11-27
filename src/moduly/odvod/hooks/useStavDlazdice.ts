import { useMemo } from "react";
import { cs } from "../i18n/cs";
import type { StavDlazdice } from "../../../core/moduly/typy";
import { todayDateOnly } from "../../../core/utils/dates";
import { useMyEntries } from "./useMyEntries";

const T = cs.dlazdica;

export function useStavDlazdiceOdvod(): StavDlazdice {
  const myEntriesQuery = useMyEntries();
  const today = todayDateOnly();

  const odvodStatus = useMemo(() => {
    const entries = myEntriesQuery.data ?? [];
    const todayMin = entries
      .filter((e) => e.datum === today)
      .reduce((sum, e) => sum + (e.minuty || 0), 0);
    if (todayMin <= 0) return T.dnesBezZaznamu;
    return T.dnesZapsano(todayMin);
  }, [myEntriesQuery.data, today]);

  return { nacitava: myEntriesQuery.isLoading, riadky: [odvodStatus] };
}
