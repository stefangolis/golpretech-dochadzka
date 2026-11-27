/**
 * Texty modulu (spisovná čeština, tykání). Spoločné texty sú v core/i18n/cs.ts.
 */
import { cs as coreCs } from "../../../core/i18n/cs";

export const cs = {
  ...coreCs,

  moduly: {
    crm: "CRM",
  },

  dlazdica: {
    crmPopis: "Firmy, nabídky, objednávky a faktury",
  },

  crm: {
    karty: {
      prehled: "Přehled",
      firmy: "Firmy",
      obchody: "Obchody",
      ukoly: "Úkoly",
      vice: "Více",
    },
    pristup: {
      titulek: "CRM",
      text: "Nemáš přístup k modulu CRM. Požádej správce o oprávnění.",
    },
    chyby: {
      nematePristup:
        "Nemáš přístup k CRM seznamům (403). Požádej správce o oprávnění ke čtení.",
      http: (status: number, detail: string) => `CRM: chyba serveru (HTTP ${status}): ${detail}`,
    },
    firmy: {
      titulek: "Firmy",
      hledat: "Název, IČO nebo město",
      hledaniNapoveda: "Hledá se od začátku názvu, města nebo IČO.",
      filtrMoje: "Moje",
      filtrPoSplatnosti: "Po splatnosti",
      filtrBezKontaktu: "Bez kontaktu 90+",
      obchodnik: (meno: string) => `Obchodník: ${meno}`,
      vsichni: "Všichni",
      bezObchodnika: "Bez obchodníka",
      vyberObchodnika: "Vyber obchodníka",
      prazdne: "Žádná firma neodpovídá filtru.",
      poSplatnosti: (castka: string) => `Po splatnosti: ${castka}`,
      posledniKontakt: (datum: string) => `Poslední kontakt: ${datum}`,
      bezKontaktu: "Zatím bez kontaktu",
      nacitamDalsi: "Načítám další…",
    },
    firma: {
      titulek: "Firma",
      ico: (ico: string) => `IČO ${ico}`,
      obchodnik: (meno: string) => `Obchodník: ${meno}`,
      bezObchodnika: "Bez obchodníka",
      volat: "Volat",
      email: "E-mail",
      navigovat: "Navigovat",
      nelzeOtevrit: "Odkaz se nepodařilo otevřít.",
      obratRok: "Obrat za 12 měsíců",
      poSplatnosti: "Po splatnosti",
      nenalezena: "Firma nebyla nalezena nebo k ní nemáš přístup.",
      doklady: "Doklady se nepodařilo načíst.",
      bezDph: "bez DPH",
      nabidky: "Otevřené nabídky",
      nabidkyCelkem: (suma: string) => `Celkem ${suma}`,
      platnostDo: (datum: string) => `Platnost do ${datum}`,
      platnostVyprsela: (datum: string) => `Platnost vypršela ${datum}`,
      zadneNabidky: "Žádné otevřené nabídky.",
      objednavky: "Objednávky",
      dodani: (datum: string) => `Dodání ${datum}`,
      bezTerminu: "Bez termínu dodání",
      zadneObjednavky: "Žádné objednávky.",
      zobrazitPolozky: "Zobrazit položky",
      skrytPolozky: "Skrýt položky",
      zadnePolozky: "Objednávka nemá položky.",
      zbyva: (mnozstvi: string) => `zbývá ${mnozstvi}`,
      faktury: "Faktury",
      splatnost: (datum: string) => `Splatnost ${datum}`,
      zbyvaUhradit: (suma: string) => `Zbývá uhradit ${suma}`,
      zadneFaktury: "Žádné faktury.",
      vystaveno: (datum: string) => `Vystaveno ${datum}`,
    },
    stav: {
      ponuka: {
        Otvorena: "Otevřená",
        Vybavena: "Vyřízená",
        Nerealizovana: "Nerealizovaná",
        Stornovana: "Stornovaná",
      } as Record<string, string>,
      objednavka: {
        Otvorena: "Otevřená",
        CiastocneVybavena: "Částečně vyřízená",
        Vybavena: "Vyřízená",
        Stornovana: "Stornovaná",
      } as Record<string, string>,
      faktura: {
        Uhradena: "Uhrazená",
        CiastocneUhradena: "Částečně uhrazená",
        Neuhradena: "Neuhrazená",
        PoSplatnosti: "Po splatnosti",
        Stornovana: "Stornovaná",
      } as Record<string, string>,
    },
  },
} as const;
