/**
 * Texty modulu (spisovná čeština, tykání). Spoločné texty sú v core/i18n/cs.ts.
 */
import { cs as coreCs, pocetDni } from "../../../core/i18n/cs";

export const cs = {
  ...coreCs,

  moduly: {
    vozidla: "Vozidla",
  },

  notifikace: {
    kanalRezervace: "Rezervace vozidel",
    konecRezervaceTitulek: "Rezervace vozidla",
    konecRezervaceText: "Dnes ti končí rezervace vozidla, nezapomeň na odevzdání nebo prodloužení.",
  },

  vozidla: {
    stav: {
      neodevzdano: (kdo: string) => `Neodevzdáno (${kdo})`,
      obsazenoDo: (datum: string, kdo: string) => `Obsazeno do ${datum} (${kdo})`,
      volneDnes: "Dnes volné",
      zadnaRezervace: "Žádná rezervace",
      prevzatoOdevzdat: (vozidlo: string) => `Vozidlo ${vozidlo} – převzato, odevzdat`,
      prevzit: (vozidlo: string) => `Vozidlo ${vozidlo} – převzít`,
      rezervovano: (vozidlo: string, obdobi: string) => `Rezervováno: ${vozidlo} ${obdobi}`,
    },
    titulek: "Vozidla",
    mojeRezervace: "Moje rezervace",
    zadnaAktivni: "Žádná aktivní rezervace.",
    prevzate: " · Převzato",
    neodovzdanoPoTermine:
      "Neodevzdáno po termínu — odevzdej vozidlo nebo prodluž rezervaci.",
    zakazka: (id: string) => `Zakázka: ${id}`,
    cil: (text: string) => `Cíl: ${text}`,
    zmenit: "Změnit",
    prevzitTlacitko: "Převzít",
    odevzdatTlacitko: "Odevzdat",
    zmenitKonec: "Změnit konec",
    zrusitRezervaci: "Zrušit rezervaci",
    zrusitRezervaciOtazka: "Zrušit rezervaci?",
    dostupnost14: "Dostupnost na 14 dní",
    zadnaAktivniVozidla: "Žádná aktivní vozidla.",
    neodovzdane: " (neodevzdáno)",
    prevzateZavorka: " (převzato)",
    novaRezervace: "Nová rezervace",
    zmenitKonecTitulek: "Změnit konec rezervace",
    zmenitRezervaci: "Změnit rezervaci",
    vozidlo: "Vozidlo",
    vozidloPovinno: "1. Vozidlo *",
    termin: "2. Termín (od – do) *",
    zakazkaPovinna: "3. Zakázka *",
    cilCesty: "4. Cíl cesty *",
    termin1: "1. Termín (od – do) *",
    zakazka2: "2. Zakázka *",
    cilCesty3: "3. Cíl cesty *",
    ulozitZmeny: "Uložit změny",
    cilPlaceholder: "např. JUTA a.s., Dvůr Králové",
    vyberteVozidlo: "Vyber vozidlo…",
    ulozitRezervaci: "Uložit rezervaci",
    rezervaceUlozena: "Rezervace uložena.",
    nacteniZakazek: "Nepodařilo se načíst zakázky.",
    terminJeden: (datum: string) => `${datum} (${pocetDni(1)})`,
    terminRozsah: (od: string, doDate: string, n: number) =>
      `${od} – ${doDate} (${pocetDni(n)})`,
    chyby: {
      vyberteVozidlo: "Vyber vozidlo.",
      odVMinulosti: "Datum Od nemůže být v minulosti.",
      doPredOdem: "Datum Do musí být stejné nebo pozdější než Od.",
      maxDelka: (n: number) => `Maximální délka rezervace je ${pocetDni(n)}.`,
      vyberteZakazku: "Vyber zakázku nebo objednávku.",
      cilPovinny: "Cíl cesty je povinný.",
      konecPredZacatkem:
        "Konec rezervace nemůže být před začátkem ani v minulosti.",
      kolize: (kdo: string, obdobi: string) =>
        `Kolize s rezervací ${kdo}, ${obdobi}.`,
      kolizePozde: (kdo: string, obdobi: string) =>
        `Pozor: kolize s rezervací ${kdo}, ${obdobi} — dohodni se, prosím.`,
    },
    api: {
      nenalezena: "Rezervace se v SharePointu nenašla.",
      http: (status: number, telo: string) => `Rezervace HTTP ${status}: ${telo}`,
      uzPrevzata: "Rezervace je už převzatá — vozidlo je potřeba odevzdat, ne zrušit.",
      uzNelzeZrusit: "Rezervaci už nelze zrušit (je vrácená nebo zrušená).",
      chybiEnv:
        "Chybí SHAREPOINT_LIST_VOZIDLA_ID nebo SHAREPOINT_LIST_REZERVACIE_ID v .env (restartuj Expo po úpravě).",
      spatnaId: (vozidla: string, rezervace: string) =>
        `Seznamy vozidel/rezervací v .env pravděpodobně nemají správné ID. SHAREPOINT_LIST_VOZIDLA_ID → „${vozidla}“ (očekávané: Vozidla), SHAREPOINT_LIST_REZERVACIE_ID → „${rezervace}“ (očekávané: Rezervacie).`,
      chybiSloupec: (sloupec: string) => `V seznamu Rezervacie chybí sloupec ${sloupec}.`,
      sloupecVolba: (nazev: string, sloupec: string, hodnota: string, povolene: string) =>
        `Sloupec „${nazev}“ (${sloupec}) v seznamu Rezervacie nepovoluje hodnotu „${hodnota}“. Povolené hodnoty: ${povolene}.`,
    },
    prevzeti: {
      titulek: "Převzetí vozidla",
      tachometr: "Stav tachometru (km) *",
      placeholderKm: "např. 125430",
      nacitamKm: "Načítám poslední stav…",
      posledniZnamy: (km: number) => `Poslední známý stav: ${km} km`,
      stavVozidla: "Stav vozidla *",
      bezVyhrad: "Bez výhrad",
      sVyhradou: "S výhradou",
      vyhrada: "Výhrada *",
      vyhradaPlaceholder: "např. škrábanec na zadním nárazníku",
      fotky: "Fotky (1–5) *",
      prevzitVozidlo: "Převzít vozidlo",
      zadajteKm: "Zadej stav tachometru (celé číslo v km).",
      vyberteStav: "Vyber stav vozidla.",
      popisVyhradu: "Popiš výhradu.",
      pridejteFotku: "Při výhradě přidej alespoň 1 fotku.",
      tachometrTitulek: "Stav tachometru",
      nizsiNezZnamy: (km: number) =>
        `Stav je nižší než poslední známý (${km} km). Zkontroluj.`,
    },
    odevzdani: {
      titulek: "Odevzdání vozidla",
      skorsie: (datum: string) =>
        `Odevzdáváš dřív — rezervace se ukončí dnes (původně do ${datum}).`,
      priPrevzeti: (km: number) => `Při převzetí: ${km} km`,
      popisPoskozeni: "Popis poškození *",
      poskozeniPlaceholder: "co a kde je poškozené",
      odevzdatVozidlo: "Odevzdat vozidlo",
      bezPoskozeni: "Bez poškození",
      sPoskozenim: "S poškozením",
      nizsiNezPrevzeti: (km: number) =>
        `Stav tachometru nemůže být nižší než při převzetí (${km} km).`,
      popisPoskozeniChyba: "Popiš poškození.",
      pridejteFotku: "Při poškození přidej alespoň 1 fotku.",
      najeto: (km: number, limit: number) =>
        `Naježděno ${km} km (víc než ${limit} km). Zkontroluj stav tachometru.`,
    },
    fotky: {
      titulek: "Fotka",
      zpracovani: "Fotku se nepodařilo zpracovat.",
      fotoaparat: "Fotoaparát",
      bezPovoleni:
        "Bez povolení fotoaparátu nelze fotit. Povol ho v nastavení nebo vyber fotku z galerie.",
      odfotit: "Vyfotit",
      zGalerie: "Z galerie",
      pocet: (n: number, max: number) => `${n}/${max} fotek`,
      nahravam: (done: number, total: number) => `Nahrávám ${done}/${total}…`,
      knihovny: (status: number, telo: string) =>
        `Knihovny dokumentů se nepodařilo načíst (HTTP ${status}): ${telo}`,
      chybiKnihovna: (nazev: string, dostupne: string) =>
        `Na SharePoint site chybí knihovna dokumentů „${nazev}“. Dostupné knihovny: ${dostupne}`,
      bezZapisu: (nazev: string) =>
        `Nemáš oprávnění zapisovat do knihovny „${nazev}“ (403). Požádej správce o přístup.`,
      nahraniZlyhalo: (cesta: string, status: number, telo: string) =>
        `Nahrání fotky ${cesta} selhalo (HTTP ${status}): ${telo}`,
    },
  },

  kalendarRozsah: {
    titulek: "Termín rezervace",
    denObsazen: "Vozidlo je v tento den už rezervované.",
    obdobiObsazeno: "Ve zvoleném období je vozidlo už rezervované. Vyber kratší úsek.",
    maxDelka: (dni: number) => `Rezervace může trvat nejvýše ${pocetDni(dni)}.`,
    tuknetePrvni: "Ťukni na první den",
    napovedaPevnyZacatek: "Začátek se nemění — ťukni na nový poslední den",
    napovedaPosledni: "Ťukni na poslední den (nebo potvrď 1 den)",
    napovedaPrvniAPosledni: "Ťukni na první a potom na poslední den",
    legenda: "Červené dny = vozidlo je už rezervované",
  },
} as const;
