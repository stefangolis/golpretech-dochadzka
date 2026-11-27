import type { WorkItem } from "../../../core/zakazky/types";
import type { TimeEntry } from "../types/timeEntry";
import type { EntrySelection } from "./validation";

/** Kľúč položky výberu zakázky/objednávky pre existujúci zápis. */
export function workKeyFromEntry(entry: TimeEntry): string | null {
  if (entry.cisloObjednavky) return `o:${entry.cisloObjednavky}`;
  if (entry.zakazkaId) return `z:${entry.zakazkaId}`;
  return null;
}

/** Výber pri úprave: nová položka z pickera, inak pôvodná zakázka/objednávka zápisu. */
export function buildSelection(
  selectedItem: WorkItem | null,
  entry: TimeEntry,
): EntrySelection | null {
  if (selectedItem) {
    return selectedItem.kind === "zakazka"
      ? {
          kind: "zakazka",
          zakazkaId: selectedItem.zakazkaId,
          cisloObjednavky: "",
        }
      : {
          kind: "objednavka",
          zakazkaId: selectedItem.zakazkaId,
          cisloObjednavky: selectedItem.cisloObjednavky,
        };
  }
  if (entry.cisloObjednavky) {
    return {
      kind: "objednavka",
      zakazkaId: entry.zakazkaId,
      cisloObjednavky: entry.cisloObjednavky,
    };
  }
  if (entry.zakazkaId) {
    return { kind: "zakazka", zakazkaId: entry.zakazkaId, cisloObjednavky: "" };
  }
  return null;
}
