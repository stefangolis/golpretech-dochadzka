import { describe, expect, it } from "vitest";
import {
  buildDokladyFilter,
  buildFirmaFilter,
  buildFirmyQuery,
  buildPolozkyFilter,
  efektivnyRozsah,
  emailUrl,
  formatCastka,
  formatDatumCrm,
  hledaniKey,
  hranicaBezKontaktu,
  jeBezKontaktu,
  jePoPlatnosti,
  navigaciaUrl,
  parseFaktura,
  parseFirma,
  spDatumKey,
  sumaPonuk,
  telefonUrl,
  zlucBezDuplicit,
  zoradFaktury,
  zoradObjednavky,
  type CrmFaktura,
  type CrmObjednavka,
  type CrmPonuka,
  type FirmyFilter,
} from "../utils/crm";
import { den, DNES, pouziFixnyCas } from "../../../core/__tests__/fixnyCas";

const NBSP = "\u00A0";

function filter(over: Partial<FirmyFilter>): FirmyFilter {
  return {
    rola: "Obchodnik",
    mojEmail: "Jan@Firma.cz",
    rozsah: { typ: "moje" },
    poSplatnosti: false,
    bezKontaktu: false,
    hladanie: "",
    ...over,
  };
}

function faktura(over: Partial<CrmFaktura>): CrmFaktura {
  return {
    id: "1",
    moneyId: "m1",
    cislo: "FV1",
    popis: "",
    sumaBezDph: 100,
    mena: "CZK",
    datumVystavenia: DNES,
    datumSplatnosti: DNES,
    datumUhrady: null,
    zostavaUhradit: 0,
    stav: "Uhradena",
    ...over,
  };
}

function objednavka(over: Partial<CrmObjednavka>): CrmObjednavka {
  return {
    id: "1",
    moneyId: "o1",
    cislo: "OP1",
    popis: "",
    sumaBezDph: 100,
    mena: "CZK",
    datumVystavenia: DNES,
    datumDodania: null,
    poznamkaExpedicie: "",
    stav: "Vybavena",
    ...over,
  };
}

describe("CRM filtre", () => {
  pouziFixnyCas();

  it("obchodník vidí vždy len svoje firmy, aj keď si zvolí iný rozsah", () => {
    expect(efektivnyRozsah("Obchodnik", { typ: "vsetci" })).toEqual({ typ: "moje" });
    const { filter: f } = buildFirmyQuery(filter({ rozsah: { typ: "vsetci" } }), DNES);
    expect(f).toBe(
      "fields/StavZaznamu eq 'Aktivna' and fields/ObchodnikEmail eq 'jan@firma.cz'",
    );
  });

  it("riaditeľ: všetci, bez obchodníka, konkrétny obchodník, moje", () => {
    const r = (rozsah: FirmyFilter["rozsah"]) =>
      buildFirmyQuery(filter({ rola: "Riaditel", rozsah }), DNES).filter;
    expect(r({ typ: "vsetci" })).toBe("fields/StavZaznamu eq 'Aktivna'");
    expect(r({ typ: "bezObchodnika" })).toBe(
      "fields/StavZaznamu eq 'Aktivna' and fields/ObchodnikEmail eq null",
    );
    expect(r({ typ: "obchodnik", email: "Eva@Firma.cz" })).toBe(
      "fields/StavZaznamu eq 'Aktivna' and fields/ObchodnikEmail eq 'eva@firma.cz'",
    );
    expect(r({ typ: "moje" })).toContain("fields/ObchodnikEmail eq 'jan@firma.cz'");
  });

  it("po splatnosti a bez kontaktu 90+ (hranica od dnešného dňa)", () => {
    const q = buildFirmyQuery(filter({ poSplatnosti: true, bezKontaktu: true }), DNES);
    const hranica = den(-90);
    expect(hranicaBezKontaktu(DNES)).toBe(hranica);
    expect(q.filter).toContain("fields/NeuhradenePoSplatnostiCZK gt 0");
    expect(q.filter).toContain(
      `(fields/PosledneRokovanie lt '${hranica}T00:00:00Z' or fields/PosledneRokovanie eq null)`,
    );
    expect(q.orderby).toBe("fields/NeuhradenePoSplatnostiCZK desc");
    expect(buildFirmyQuery(filter({}), DNES).orderby).toBe("fields/Title asc");
  });

  it("hľadanie: bez diakritiky, malé písmená; IČO len pre číslice; apostrof escapovaný", () => {
    expect(hledaniKey("  Žluťoučký   KŮŇ ")).toBe("zlutoucky kun");
    const text = buildFirmyQuery(filter({ hladanie: "Brno O'Neil" }), DNES).filter;
    expect(text).toContain(
      "(startswith(fields/HledaniNazev,'brno o''neil') or startswith(fields/HledaniMesto,'brno o''neil'))",
    );
    expect(text).not.toContain("fields/ICO");
    const ico = buildFirmyQuery(filter({ hladanie: "123 45" }), DNES).filter;
    expect(ico).toContain("startswith(fields/ICO,'12345')");
    expect(buildFirmyQuery(filter({ hladanie: "   " }), DNES).filter).not.toContain(
      "startswith",
    );
  });

  it("doklady a firma: obchodník s ObchodnikEmail, riaditeľ bez obmedzenia", () => {
    expect(buildDokladyFilter("42", "Obchodnik", "jan@firma.cz")).toBe(
      "fields/FirmaMoneyId eq '42' and fields/ObchodnikEmail eq 'jan@firma.cz'",
    );
    expect(
      buildDokladyFilter("42", "Riaditel", "jan@firma.cz", {
        stlpec: "StavUhrady",
        hodnoty: ["Neuhradena", "PoSplatnosti"],
      }),
    ).toBe(
      "fields/FirmaMoneyId eq '42' and (fields/StavUhrady eq 'Neuhradena' or fields/StavUhrady eq 'PoSplatnosti')",
    );
    expect(buildFirmaFilter("42", "Riaditel", "jan@firma.cz")).toBe("fields/MoneyId eq '42'");
    expect(buildFirmaFilter("42", "Obchodnik", "jan@firma.cz")).toBe(
      "fields/MoneyId eq '42' and fields/ObchodnikEmail eq 'jan@firma.cz'",
    );
    expect(buildPolozkyFilter("7")).toBe("fields/ObjednavkaMoneyId eq '7'");
  });
});

describe("CRM formátovanie", () => {
  pouziFixnyCas();

  it("sumy: Kč, cudzia mena, desatinné miesta, tisíce, záporné", () => {
    expect(formatCastka(0)).toBe(`0${NBSP}Kč`);
    expect(formatCastka(1234567)).toBe(`1${NBSP}234${NBSP}567${NBSP}Kč`);
    expect(formatCastka(1234.5, "EUR")).toBe(`1${NBSP}234,50${NBSP}EUR`);
    expect(formatCastka(99.999, "czk")).toBe(`100${NBSP}Kč`);
    expect(formatCastka(-1500.25)).toBe(`−1${NBSP}500,25${NBSP}Kč`);
    expect(formatCastka(10, "")).toBe(`10${NBSP}Kč`);
  });

  it("dátumy zo SharePointu (12:00 UTC) a formát", () => {
    expect(spDatumKey(`${DNES}T12:00:00Z`)).toBe(DNES);
    expect(spDatumKey("2026-12-31T23:30:00Z")).toBe("2027-01-01");
    expect(spDatumKey("")).toBeNull();
    expect(spDatumKey(null)).toBeNull();
    expect(spDatumKey("nezmysel")).toBeNull();
    expect(formatDatumCrm("2026-10-07")).toBe("7. 10. 2026");
    expect(formatDatumCrm(null)).toBe("");
  });

  it("platnosť ponuky a bez kontaktu", () => {
    expect(jePoPlatnosti(den(-1), DNES)).toBe(true);
    expect(jePoPlatnosti(DNES, DNES)).toBe(false);
    expect(jePoPlatnosti(null, DNES)).toBe(false);
    expect(jeBezKontaktu(null, DNES)).toBe(true);
    expect(jeBezKontaktu(den(-91), DNES)).toBe(true);
    expect(jeBezKontaktu(den(-90), DNES)).toBe(false);
  });

  it("súčet ponúk po menách, CZK prvé", () => {
    const p = (sumaBezDph: number, mena: string) => ({ sumaBezDph, mena }) as CrmPonuka;
    expect(sumaPonuk([p(100, "EUR"), p(200, "CZK"), p(50, "EUR")])).toEqual([
      { mena: "CZK", suma: 200 },
      { mena: "EUR", suma: 150 },
    ]);
    expect(sumaPonuk([])).toEqual([]);
  });
});

describe("CRM parsovanie a zoradenie", () => {
  pouziFixnyCas();

  it("firma: chýbajúce polia, čísla ako text, GPS 0 = bez GPS", () => {
    const f = parseFirma("5", {
      Title: " Firma ",
      MoneyId: "abc",
      ObchodnikEmail: "Jan@Firma.cz",
      NeuhradenePoSplatnostiCZK: "1500,5",
      GpsLat: 0,
      GpsLon: 16.6,
      PosledneRokovanie: `${DNES}T12:00:00Z`,
    });
    expect(f).toMatchObject({
      id: "5",
      nazov: "Firma",
      moneyId: "abc",
      obchodnikEmail: "jan@firma.cz",
      neuhradenePoSplatnostiCZK: 1500.5,
      obratRokCZK: 0,
      gpsLat: null,
      gpsLon: 16.6,
      telefon: "",
      posledneRokovanie: DNES,
    });
  });

  it("faktúra: mena predvolene CZK", () => {
    expect(parseFaktura("1", { Title: "FV1" }).mena).toBe("CZK");
  });

  it("faktúry: neuhradené hore podľa splatnosti, potom ostatné od najnovšej", () => {
    const r = zoradFaktury([
      faktura({ id: "a", stav: "Uhradena", datumVystavenia: den(-30) }),
      faktura({ id: "b", stav: "Neuhradena", datumSplatnosti: den(10) }),
      faktura({ id: "c", stav: "PoSplatnosti", datumSplatnosti: den(-5) }),
      faktura({ id: "d", stav: "Uhradena", datumVystavenia: den(-2) }),
      faktura({ id: "e", stav: "Stornovana", datumVystavenia: den(-10) }),
    ]);
    expect(r.map((f) => f.id)).toEqual(["c", "b", "d", "e", "a"]);
  });

  it("objednávky: otvorené hore podľa dodania (bez termínu na konci), potom ostatné", () => {
    const r = zoradObjednavky([
      objednavka({ id: "a", stav: "Vybavena", datumVystavenia: den(-1) }),
      objednavka({ id: "b", stav: "Otvorena", datumDodania: null }),
      objednavka({ id: "c", stav: "CiastocneVybavena", datumDodania: den(3) }),
      objednavka({ id: "d", stav: "Otvorena", datumDodania: den(1) }),
    ]);
    expect(r.map((o) => o.id)).toEqual(["d", "c", "b", "a"]);
  });

  it("zlúčenie bez duplicít ponechá prvý výskyt", () => {
    const r = zlucBezDuplicit(
      [objednavka({ id: "1", stav: "Otvorena" })],
      [objednavka({ id: "1", stav: "Vybavena" }), objednavka({ id: "2" })],
    );
    expect(r.map((o) => [o.id, o.stav])).toEqual([
      ["1", "Otvorena"],
      ["2", "Vybavena"],
    ]);
  });
});

describe("CRM odkazy", () => {
  it("telefón, e-mail, navigácia (GPS má prednosť, inak adresa)", () => {
    expect(telefonUrl("+420 777 123 456")).toBe("tel:+420777123456");
    expect(telefonUrl("")).toBeNull();
    expect(emailUrl("info@firma.cz; obchod@firma.cz")).toBe("mailto:info@firma.cz");
    expect(emailUrl("bez zavináče")).toBeNull();

    const adresa = { ulice: "Hlavní 1", mesto: "Brno", psc: "602 00", stat: "Česko" };
    expect(navigaciaUrl({ ...adresa, gpsLat: 49.19, gpsLon: 16.6 })).toBe(
      "https://www.google.com/maps/dir/?api=1&destination=49.19,16.6",
    );
    expect(navigaciaUrl({ ...adresa, gpsLat: null, gpsLon: null })).toBe(
      `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent("Hlavní 1, 602 00 Brno, Česko")}`,
    );
    expect(
      navigaciaUrl({ ulice: "", mesto: "", psc: "", stat: "Česko", gpsLat: null, gpsLon: null }),
    ).toBeNull();
  });
});
