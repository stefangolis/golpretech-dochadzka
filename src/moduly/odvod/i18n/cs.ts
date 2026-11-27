/**
 * Texty modulu (spisovná čeština, tykání). Spoločné texty sú v core/i18n/cs.ts.
 */
import { cs as coreCs } from "../../../core/i18n/cs";

export const cs = {
  ...coreCs,

  moduly: {
    odvod: "Odvod hodin",
  },

  dlazdica: {
    dnesBezZaznamu: "Dnes bez záznamu",
    dnesZapsano: (min: number) => `Dnes zapsáno: ${min} min`,
  },

  odvod: {
    minuty: {
      nadZapis: (minuty: number, hm: string) =>
        `Zapisuješ ${minuty} minut (${hm}), tedy víc než 8 hodin na jeden záznam.`,
      nadDen: (datum: string, minuty: number, hm: string) =>
        `Po tomto záznamu budeš mít ${datum} odpracováno ${minuty} minut (${hm}).`,
      opravduUlozit: "Opravdu uložit?",
      pokracovat: "Pokračovat?",
    },
    validace: {
      datumNovy: "Datum může být jen dnes nebo v rámci posledního týdne (ne v budoucnosti).",
      datumUprava: "Datum může být jen v rámci posledního týdne (ne v budoucnosti).",
      vyberteZakazku: "Vyber zakázku nebo objednávku.",
      minuty: "Minuty musí být celé číslo od 1 do 720.",
      vyberteUkon: "Vyber úkon ze seznamu.",
      reworkPoznamka: "U Rework je poznámka povinná.",
    },
    titulek: "Odvod hodin",
    novyZapis: "Nový zápis",
    datum: "1. Datum *",
    zakazka: "2. Zakázka / objednávka *",
    minutyLabel: "3. Minuty (1–720) *",
    ukon: "4. Úkon *",
    poznamka: "Poznámka",
    rucne: "ručně",
    vyberteUkon: "Vyber úkon…",
    poznamkaPovinna: "Povinná u Rework",
    poznamkaVolitelna: "Nepovinná",
    ulozitZapis: "Uložit zápis",
    skontrolujMinuty: "Zkontroluj minuty",
    ulozene: (minuty: number, ukon: string) => `Uloženo: ${minuty} min · ${ukon}`,
    skontrolujteFormular: "Zkontroluj formulář.",
    mojeZaznamy: "Moje záznamy",
    posledniTyden: "Poslední týden",
    prazdne: "Zatím žádné záznamy.",
    zobrazitVse: (n: number) => `Zobrazit všechny (${n})`,
    upravitZaznamy: "Upravit záznamy",
    klepnutimUpravite: "Ťukni a upravíš",
    upravitZaznam: "Upravit záznam",
    ulozitZmeny: "Uložit změny",
    staryZaznam: "Záznam starší než týden nelze upravit.",
    manualne: "Manuálně",
    minutyTitulek: "Minuty",
    nacteniZaznamu: "Nepodařilo se načíst záznamy.",
    datumKratky: "Datum *",
    zakazkaKratka: "Zakázka / objednávka *",
    rework: "Rework",
  },
} as const;
