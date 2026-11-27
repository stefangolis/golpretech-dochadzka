/**
 * Všechny texty, které vidí uživatel (spisovná čeština).
 * Interní názvy a hodnoty v SharePointu (Prichod, SluzobnaCesta, Ziadost…) se zde NEPŘEKLÁDAJÍ —
 * jsou to jen klíče, ke kterým patří český text.
 */

/** 1 den / 2 dny / 5 dní */
export function pocetDni(n: number): string {
  if (n === 1) return "1 den";
  if (n >= 2 && n <= 4) return `${n} dny`;
  return `${n} dní`;
}

/** 1 hodina / 2 hodiny / 5 hodin (celé číslo) */
export function pocetHodinSlovy(n: number): string {
  if (n === 1) return "1 hodina";
  if (n >= 2 && n <= 4) return `${n} hodiny`;
  return `${n} hodin`;
}

export const cs = {
  nazov: "Golpretech Docházka",

  spolecne: {
    zpet: "← Zpět",
    zpetHub: "← Hub",
    ano: "Ano",
    ne: "Ne",
    ok: "OK",
    ulozit: "Uložit",
    ukladam: "Ukládám…",
    zrusit: "Zrušit",
    zavrit: "Zavřít",
    potvrdit: "Potvrdit",
    pokracovat: "Pokračovat",
    odeslat: "Odeslat",
    upravit: "Upravit",
    smazat: "Smazat",
    hotovo: "Hotovo",
    nacitam: "Načítám…",
    obnovit: "Obnovit",
    zkusitZnovu: "Zkus to znovu",
    hledat: "Hledat",
    vybrat: "Vybrat",
    nevybrano: "Nevybráno",
    chyba: "Chyba",
    neznamaChyba: "Neznámá chyba",
    nepodariloSeNacist: "Nepodařilo se načíst data.",
    nejstePrihlasen: "Nejsi přihlášen.",
    nepodariloSeZiskatToken: "Nepodařilo se získat přístupový token. Přihlas se znovu.",
    offline: "Jsi offline. Zkontroluj připojení k internetu.",
    casovyLimit: (co: string) => `${co}: vypršel časový limit spojení.`,
    skryt: "Skrýt",
    opravit: "Opravit",
    dnes: "Dnes",
    vyberte: "Vyber…",
  },

  auth: {
    platnostVyprsela: "Platnost přihlášení vypršela. Přihlas se znovu.",
    neniPripraveno: "Přihlášení ještě není připravené. Zkus to znovu.",
    zlyhalo: (typ: string) => `Přihlášení selhalo (${typ}).`,
    useAuthMimo: "useAuth musí být uvnitř AuthProvider.",
    chybiEntra:
      "Chybí ENTRA_TENANT_ID nebo ENTRA_CLIENT_ID v souboru .env (restartuj Expo po úpravě).",
    graphBezEmailu: "Účet Microsoft nemá e-mail (mail ani userPrincipalName).",
    graphMeZlyhal: (status: number, telo: string) =>
      `Načtení profilu selhalo (HTTP ${status}): ${telo}`,
  },

  prihlaseni: {
    titulek: "Golpretech Docházka",
    podtitulek: "Přihlas se firemním účtem Office 365.",
    prihlasit: "Přihlas se přes Microsoft",
    redirectUri: "Redirect URI (do Entra ID):",
  },

  hub: {
    odhlasit: "Odhlásit",
    coChceteDelat: "Co chceš dělat?",
  },

  picker: {
    zakazkaObjednavka: "Zakázka / objednávka",
    hledat: "Hledat kód, název, zákazníka…",
    nicNenalezeno: "Nic nenalezeno.",
    nacteniSeznamu: "Nepodařilo se načíst seznam.",
    ukon: "Úkon",
    nacteniUkonu: "Nepodařilo se načíst úkony.",
    prazdnySeznamUkonu: "Seznam úkonů je prázdný.",
    vyberteZakazku: "Vyber zakázku nebo objednávku…",
  },

  sharepoint: {
    chybiEnv:
      "Chybí SharePoint proměnné v .env (SITE_ID / LIST_*). Restartuj Expo po úpravě.",
    nematePristup:
      "Nemáš přístup k SharePoint seznamu (403). Požádej správce, aby ti na webu docházky přidal oprávnění Upravit (seznamy Zakázky, Přijaté objednávky a Časové záznamy).",
    prihlaseniVyprslo: "Přihlášení vypršelo. Odhlas se a přihlas se znovu.",
    chybiSiteId: "Chybí SHAREPOINT_SITE_ID v .env (restartuj Expo po úpravě).",
    chybiSeznam: (envName: string, displayName: string) =>
      `Chybí ${envName} a seznam ${displayName} se na SharePoint site nenašel.`,
    chybiSloupecDostupne: (seznam: string, sloupec: string, dostupne: string) =>
      `V seznamu ${seznam} chybí sloupec ${sloupec}. Dostupné sloupce: ${dostupne}`,
    mapovaniPoli: (msg: string, summary: string) =>
      `${msg}\nMapování polí: ${summary}`,
    neznamaPole: (seznam: string, pole: string, dostupne: string) =>
      `Seznam „${seznam}“ nezná pole: ${pole}. Interní názvy sloupců Graph API: ${dostupne}`,
  },

  api: {
    stejnySloupec: (seznam: string, a: string, b: string, sloupec: string) =>
      `Sloupce ${a} a ${b} v seznamu ${seznam} ukazují na stejný sloupec (${sloupec}).`,
    chybiSloupec: (seznam: string, sloupec: string) =>
      `V seznamu ${seznam} chybí sloupec ${sloupec}.`,
    typ1Systemovy:
      "Sloupec Typ1 v seznamu DochadzkaUdalosti se shoduje se systémovým sloupcem Typ.",
  },

  kalendar: {
    vyberteDatum: "Vyber datum",
    vybratDny: "Vyber dny",
    zmenitDny: "Změnit dny",
    titulek: "Výběr dnů",
    napovedaVyber: "Ťukni na dny, které chceš vybrat nebo zrušit.",
    napovedaRozsahPrvni: "Ťukni na první den rozsahu.",
    napovedaRozsahPosledni: "Ťukni na poslední den rozsahu.",
    vybratRozsah: "Vyber rozsah",
    rozsahZrusit: "Zrušit rozsah",
    vymazat: "Vymazat výběr",
    nicNevybrano: "Žádný den není vybrán",
    vybrano: (n: number) => `Vybráno: ${pocetDni(n)}`,
    legendaVikend: "Víkend / svátek",
    legendaObsazeno: "Už máš žádost",
    denObsazen: "Na tento den už máš aktivní žádost.",
    denNepracovni: "Víkend nebo státní svátek nelze vybrat.",
    denMimoRozsah: "Tento den nelze vybrat.",
    predchoziMesic: "Předchozí měsíc",
    dalsiMesic: "Další měsíc",
  },
} as const;
