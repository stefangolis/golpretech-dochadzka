import { describe, expect, it } from "vitest";
import type { WorkItem } from "../../../core/zakazky/types";
import type { TimeEntry } from "../types/timeEntry";
import { buildSelection, workKeyFromEntry } from "../utils/upravaZapisu";

function zapis(p: Partial<TimeEntry> = {}): TimeEntry {
  return {
    id: "1",
    zamestnanecEmail: "a@b.cz",
    datum: "2026-03-10",
    zakazkaId: "",
    cisloObjednavky: "",
    minuty: 60,
    ukon: "Montáž",
    rework: false,
    poznamka: "",
    casZapisu: "",
    created: "",
    ...p,
  };
}

function polozka(p: Partial<WorkItem>): WorkItem {
  return {
    key: "",
    kind: "zakazka",
    zakazkaId: "",
    nazov: "",
    zakaznik: "",
    objednavkaFirma: "",
    cisloObjednavky: "",
    label: "",
    subtitle: "",
    searchText: "",
    ...p,
  };
}

describe("workKeyFromEntry", () => {
  it("objednávka má prednosť pred zakázkou", () => {
    expect(workKeyFromEntry(zapis({ zakazkaId: "Z1", cisloObjednavky: "O7" }))).toBe("o:O7");
  });

  it("len zakázka", () => {
    expect(workKeyFromEntry(zapis({ zakazkaId: "Z1" }))).toBe("z:Z1");
  });

  it("bez zakázky aj objednávky", () => {
    expect(workKeyFromEntry(zapis())).toBeNull();
  });
});

describe("buildSelection", () => {
  it("vybraná zakázka z pickera prepíše pôvodnú objednávku", () => {
    const sel = buildSelection(
      polozka({ kind: "zakazka", zakazkaId: "Z2" }),
      zapis({ zakazkaId: "Z1", cisloObjednavky: "O7" }),
    );
    expect(sel).toEqual({ kind: "zakazka", zakazkaId: "Z2", cisloObjednavky: "" });
  });

  it("vybraná objednávka z pickera", () => {
    const sel = buildSelection(
      polozka({ kind: "objednavka", zakazkaId: "Z2", cisloObjednavky: "O9" }),
      zapis(),
    );
    expect(sel).toEqual({ kind: "objednavka", zakazkaId: "Z2", cisloObjednavky: "O9" });
  });

  it("bez výberu ostane pôvodná objednávka zápisu", () => {
    expect(buildSelection(null, zapis({ zakazkaId: "Z1", cisloObjednavky: "O7" }))).toEqual({
      kind: "objednavka",
      zakazkaId: "Z1",
      cisloObjednavky: "O7",
    });
  });

  it("bez výberu ostane pôvodná zakázka zápisu", () => {
    expect(buildSelection(null, zapis({ zakazkaId: "Z1" }))).toEqual({
      kind: "zakazka",
      zakazkaId: "Z1",
      cisloObjednavky: "",
    });
  });

  it("bez výberu a bez zakázky vráti null", () => {
    expect(buildSelection(null, zapis())).toBeNull();
  });
});
