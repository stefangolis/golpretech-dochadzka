export type WorkItemKind = "zakazka" | "objednavka";

export type WorkItem = {
  key: string;
  kind: WorkItemKind;
  zakazkaId: string;
  nazov: string;
  zakaznik: string;
  /** Firma z prijatej objednávky (ak ide o objednávku) */
  objednavkaFirma: string;
  cisloObjednavky: string;
  /** Hlavný riadok */
  label: string;
  /** Druhý riadok (voliteľný) */
  subtitle: string;
  searchText: string;
};
