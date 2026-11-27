import type { TimeEntry } from "../types/timeEntry";
import {
  formatEntryZakazkaLabel,
  type ZakazkaLookup,
} from "../../../core/zakazky/workItemsPicker";

export function formatTimeEntryWorkLine(
  entry: Pick<TimeEntry, "zakazkaId" | "cisloObjednavky">,
  lookup: ZakazkaLookup,
): string {
  const zakLabel = formatEntryZakazkaLabel(entry.zakazkaId, lookup);
  if (entry.cisloObjednavky) {
    return `${entry.cisloObjednavky} / ${zakLabel}`;
  }
  return zakLabel;
}
