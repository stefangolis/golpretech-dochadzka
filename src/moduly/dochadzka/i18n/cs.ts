/**
 * Texty modulu (spisovná čeština, tykání). Spoločné texty sú v core/i18n/cs.ts.
 */
import { cs as coreCs, pocetDni } from "../../../core/i18n/cs";

export const cs = {
  ...coreCs,

  moduly: {
    dochazka: "Docházka",
  },

  dlazdica: {
    veFronte: (stav: string, pocet: number) => `${stav} · čeká na odeslání: ${pocet}`,
  },

  dochazka: {
    typ: {
      Prichod: "Příchod",
      Odchod: "Odchod",
      SukromnyOdchod: "Soukromý odchod",
      SluzobnyOdchod: "Služební odchod",
      Lekar: "Lékař",
      FajciarskaPrestavka: "Kuřácká přestávka",
    },
    dnes: {
      cekaNaOdeslani: "čeká na odeslání",
      zrusena: "zrušená",
      schvaleno: "schváleno",
      vPraciOd: (cas: string) => `V práci od ${cas}`,
      mimoPraci: "Mimo práci",
      preruseni: (typ: string, cas: string) =>
        `${typ} od ${cas} — počítá se do odpracované doby`,
      odpracovano: (cas: string) => `Dnes odpracováno ≈ ${cas}`,
      prubezne: " (průběžně)",
      obed: "včetně odpočtu 30 min na oběd",
      zToSluzebniCesta: (cas: string) => `z toho služební cesta ${cas} (bez oběda)`,
      dovolenaNv: (cas: string) => `Dovolená / NV: ${cas}`,
      keSchvaleni: (pocet: number) => `Ke schválení: ${pocet}`,
      keSchvaleniNapoveda: "Ťukni pro zobrazení žádostí.",
      veFronte: (pocet: number) => `Čeká na odeslání: ${pocet}`,
      odesleSeSamo: "Odešle se automaticky po připojení k internetu.",
      posledniChyba: (chyba: string) => `Poslední chyba: ${chyba}`,
      odeslatTed: "Odeslat teď",
      nfcNepodporovano: "Telefon nepodporuje NFC",
      nfcNepodporovanoText: "Záznam přes nálepku na tomto telefonu není možný.",
      nfcVypnuto: "NFC je vypnuté",
      nfcVypnutoText:
        "Zapni NFC v Nastavení telefonu (Připojená zařízení → Předvolby připojení → NFC, nebo stáhni lištu shora a ťukni na NFC). Potom přilož telefon k nálepce u vchodu.",
      nfcNastaveni: "Otevřít nastavení NFC",
      prilozTelefon: "Přilož telefon k nálepce u vchodu",
      prilozTelefonText: "Obrazovka musí být zapnutá a odemčená — aplikace se otevře sama.",
      bezNalepky: "Zapsat bez nálepky",
      dnesniUdalosti: "Dnešní události",
      zadnaUdalost: "Dnes zatím žádná událost.",
      mujMesic: "Můj měsíc",
      zadosti: (keSchvaleni: number) =>
        keSchvaleni ? `Žádosti · ke schválení ${keSchvaleni}` : "Žádosti",
      hlas: "Zvuk a hlas",
      hlasPopis: "Po přiložení nálepky a po zápisu příchodu a odchodu",
    },
    mesic: {
      zustatekNenastaven: "Zůstatek zatím není nastaven – kontaktuj HR",
      fond: "Měsíční fond",
      fondPopis: (dni: number, hodinyDen: string) =>
        `${dni} pracovních dní × ${hodinyDen} (bez víkendů a svátků ČR)`,
      odpracovano: (cas: string) => `Odpracováno ≈ ${cas}`,
      dovolenaNv: (cas: string) => ` · dovolená / NV ${cas}`,
      chybiOdchod: (dni: number) => `⚠ chybí odchod: ${dni} d.`,
      zustatky: "Aktuální zůstatky",
      zustatekDovolene: "Zůstatek dovolené",
      naplanovano: (hodiny: string, dni: string) => `z toho naplánováno: ${hodiny} · ${dni}`,
      cekaNaSchvaleni: (hodiny: string, dni: string) => `čeká na schválení: ${hodiny} · ${dni}`,
      dovolenaStavK: (datum: string) => `Stav k ${datum} mínus schválené dovolené po tomto dni.`,
      zustatekPrescasu: "Zůstatek přesčasů",
      chybiOdchodNeuplne: (dni: number) =>
        `⚠ chybí odchod: ${dni} d. — tyto dny jsou započítány neúplně`,
      prescasyStavK: (datum: string) => `Orientačně, uzávěrku dělá HR. Stav k ${datum}.`,
    },
    pristup: {
      titulek: "Bez přístupu",
      text: "Nemáš přístup k Docházce, kontaktuj HR",
    },
    zapis: {
      zapsan: "zapsán",
      zapsana: "zapsána",
      bezPripojeni: " — bez připojení, odešle se později",
      polohaZjistuji: "zjišťuji…",
      polohaNepovolena: "nepovolena (zápis je možný)",
      polohaNedostupna: "nedostupná (zápis je možný)",
      polohaZjistenaPresnost: (m: string) => `zjištěna (${m} m)`,
      polohaZjistena: "zjištěna",
      nalepka: "Nálepka",
      overena: "ověřená",
      prilozenaV: (cas: string) => ` · přiložena v ${cas}`,
      bezNalepkyPoloha: (poloha: string) => `Zápis bez nálepky · poloha ${poloha}`,
      overujiNalepku: "Ověřuji nálepku…",
      nalepkuNelzeOverit: "Nálepku se nepodařilo ověřit",
      nalepkaOfflineText:
        "Bez připojení se nálepka ověří jen tehdy, pokud má aplikace uložený seznam nálepek. Zkus to znovu po připojení.",
      neznamyTag: "Neznámý tag",
      neznamyTagText: "Tato nálepka není v seznamu aktivních nálepek. Nic se nezapsalo.",
      uidNalepky: "UID nálepky (sloupec TagUID v DochadzkaNfcTagy):",
      zkopirovano: "Zkopírováno",
      kopirovatUid: "Kopírovat UID",
      zkontrolovatZnovu: "Zkontroluj znovu",
      bezNalepkyNepovoleno: "Zápis bez nálepky není povolen",
      prilozTelefon: "Přilož telefon k nálepce u vchodu.",
      uzZapsano: (typ: string, cas: string) => `Už zapsáno: ${typ} ${cas}`,
      opakovanePrilozeni: "Opakované přiložení do 60 sekund nový záznam nevytváří.",
      potvrditTed: "Potvrdit teď",
      navrat: " (návrat)",
      ulozi: (s: number) => `Uloží se za ${s} s`,
      jinaUdalost: "Jiná událost:",
      zpet: "Zpět",
    },
  },

  /** Hlasové potvrzení (cs-CZ, náhradně sk-SK, jinak ticho) */
  hlas: {
    Prichod: "Vítej v práci",
    Odchod: "Už jdeš?",
  },

  zadosti: {
    druh: {
      SluzobnaCesta: "Služební cesta",
      HomeOffice: "Home office",
      SpatnaPritomnost: "Zpětná přítomnost",
      Dovolenka: "Dovolená",
      NahradneVolno: "Náhradní volno",
    },
    stav: {
      Ziadost: "Čeká na schválení",
      Schvalene: "Schváleno",
      Zamietnute: "Zamítnuto",
      Zrusene: "Zrušeno",
    },
    castDna: {
      Cely: "Celý den",
      Dopoludnie: "Dopoledne",
      Popoludnie: "Odpoledne",
    },

    chyby: {
      vyberteDen: "Vyber alespoň jeden den.",
      maxDni: (n: number) => `V jedné žádosti může být nejvýše ${pocetDni(n)}.`,
      denDvakrat: (den: string) => `Den ${den} je vybraný dvakrát.`,
      zpetneNejvys: (druh: string, n: number) =>
        `${druh} lze zadat nejvýše ${pocetDni(n)} zpětně.`,
      neZpetne: (druh: string) => `${druh} nelze zadat zpětně.`,
      dopreduNejvys: (druh: string, n: number) =>
        `${druh} lze zadat nejvýše ${pocetDni(n)} dopředu.`,
      zpetnaNeDoBudoucna: "Zpětnou přítomnost nelze zadat do budoucnosti.",
      nepracovniDen: (den: string) => `${den} není pracovní den (víkend nebo státní svátek).`,
      casDoPozdeji: (den: string) => `${den}: čas do musí být pozdější než čas od.`,
      odchodPozdeji: (den: string) => `${den}: čas odchodu musí být pozdější než čas příchodu.`,
      odchodVBudoucnu: (den: string) => `${den}: čas odchodu nemůže být v budoucnosti.`,
      vyplnteDuvod: "Vyplň důvod.",
      hodinyMezi: (den: string, fond: string) =>
        `${den}: počet hodin musí být mezi 0 a ${fond}.`,
      prekryv: (popis: string) => `Překrývá se s tvou žádostí: ${popis}.`,
      neplatnyCas: (den: string) => `${den}: zadej čas ve tvaru H:MM.`,
    },

    detail: {
      titulek: "Žádost",
      uzNeceka: "Žádost už nečeká na schválení.",
      nemuzete: "Tuto žádost nemůžeš schválit ani zamítnout.",
      duvodZamitnuti: "Důvod zamítnutí *",
      zamitnout: "Zamítnout",
      zamitnoutTri: "Zamítnout…",
      schvalit: "Schválit",
      schvaleno: "Schváleno",
      zamitnuto: "Zamítnuto",
    },

    keSchvaleni: {
      titulek: "Ke schválení",
      hr: "HR: zobrazují se všechny čekající žádosti.",
      nejsteSchvalovatel: "Nejsi schvalovatelem žádného zaměstnance.",
      prazdne: "Žádné žádosti nečekají na schválení.",
    },

    seznam: {
      titulek: "Žádosti",
      mojeZadosti: "Moje žádosti",
      obdobi: (dni: number) => `Posledních ${dni} dní a budoucí.`,
      prazdne: "Zatím žádné žádosti.",
      keSchvaleni: (pocet: number) => (pocet ? `Ke schválení (${pocet})` : "Ke schválení"),
      celkem: (hodiny: string) => `Celkem ${hodiny}`,
      duvod: "Důvod: ",
      poznamka: "Poznámka: ",
      zamitnuto: "Zamítnuto: ",
    },

    nova: {
      titulek: "Nová žádost",
      popisAuto: (zpet: number, dopredu: number) =>
        `Schválí se automaticky · až ${pocetDni(zpet)} zpětně, ${pocetDni(dopredu)} dopředu`,
      popisZpetna: (zpet: number) => `Zapomenutý záznam · nejvýše ${pocetDni(zpet)} zpětně`,
      popisNadrizeny: "Schvaluje nadřízený",
      dny: "Dny",
      vyberteDny: "Vyber dny v kalendáři",
      poznamkaNepovinna: "Poznámka (nepovinné)",
      casPoDnech: "Čas po dnech",
      stejnyCas: "Stejný čas pro všechny",
      vsechnyDny: "Všechny dny",
      prichodOdchod: "Příchod – odchod po dnech",
      duvod: "Důvod *",
      duvodPlaceholder: "Např. zapomenutý telefon",
      dovolenaSouhrn: (pocet: number, hodiny: string) =>
        `Vybráno: ${pocetDni(pocet)} · celkem ${hodiny}.`,
      dovolenaPozn: "Víkendy a státní svátky nelze vybrat.",
      celyDen: (hodiny: string) => `Celý den (${hodiny})`,
      pocetHodin: "Počet hodin",
      hodinyPlaceholder: "např. 4",
      zadejteHodiny: (den: string) => `${den}: zadej počet hodin.`,
      vyberteDruh: "Vyber druh žádosti.",
      nelzeOdeslat: "Žádost nelze odeslat.",
      zapsat: "Zapsat",
      odeslatKeSchvaleni: "Odeslat ke schválení",
      zapsanoTitulek: "Zapsáno",
      zapsanoText: (druh: string) => `${druh}: zapsáno a schváleno.`,
      odeslanoTitulek: "Žádost odeslána",
      odeslanoText: "Žádost čeká na schválení nadřízeným.",
      odebratDen: "Odebrat den",
      svatek: "státní svátek",
      vikend: "víkend",
    },

    api: {
      nelzeUlozit: (msg: string) => `Žádost se nepodařilo uložit: ${msg}`,
      vlastniJenSamSobe: "Vlastní žádost můžeš schválit jen tehdy, pokud jsi sám sobě nadřízený.",
      bezOpravneni: "Ke schválení ani zamítnutí této žádosti nemáš oprávnění.",
      uzVyrizena: "Žádost už byla vyřízena (schválena, zamítnuta nebo zrušena).",
      vyplnteDuvodZamitnuti: "Vyplň důvod zamítnutí.",
      bezNadrizeneho: "Nemáš nastaveného nadřízeného, kontaktuj HR.",
    },

    zruseni: {
      tlacitko: "Zrušit žádost",
      titulek: "Zrušit žádost?",
      zrusiSe: "Zruší se:",
      zustava: "Zůstává platné (den už začal nebo proběhl):",
      potvrdit: "Zrušit žádost",
      ponechat: "Ponechat",
      nicKZruseni: "Žádný den této žádosti už nelze zrušit — všechny už začaly nebo proběhly.",
      nenalezena: "Žádost nebyla nalezena.",
      cizi: "Zrušit můžeš jen vlastní žádost.",
      hotovo: (n: number) => `Zrušeno: ${pocetDni(n)}.`,
    },
  },
} as const;
