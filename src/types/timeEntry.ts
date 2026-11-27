export type TimeEntry = {
  id: string;
  zamestnanecEmail: string;
  datum: string;
  zakazkaId: string;
  cisloObjednavky: string;
  minuty: number;
  ukon: string;
  rework: boolean;
  poznamka: string;
  casZapisu: string;
  /** SharePoint Created (CasZapisu môže byť len dátum) */
  created: string;
};
