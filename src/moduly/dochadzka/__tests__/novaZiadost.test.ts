import { describe, expect, it } from "vitest";
import { cs } from "../i18n/cs";
import {
  PREDVOLENE_CASY,
  PREDVOLENE_NV,
  parseHodiny,
  popisDruhu,
  poznamkaDna,
} from "../utils/novaZiadost";

const T = cs.zadosti.nova;

describe("novaZiadost", () => {
  it("predvolené časy 8:00–16:30 a celý deň náhradného voľna", () => {
    expect(PREDVOLENE_CASY).toEqual({ od: "8:00", do: "16:30" });
    expect(PREDVOLENE_NV).toEqual({ celyDen: true, hodiny: "" });
  });

  it("popis druhu", () => {
    expect(popisDruhu("SluzobnaCesta")).toBe(popisDruhu("HomeOffice"));
    expect(popisDruhu("SpatnaPritomnost")).not.toBe(popisDruhu("HomeOffice"));
    expect(popisDruhu("Dovolenka")).toBe(T.popisNadrizeny);
    expect(popisDruhu("NahradneVolno")).toBe(T.popisNadrizeny);
  });

  it("poznámka dňa: sviatok, víkend, pracovný deň", () => {
    expect(poznamkaDna("2026-12-25")).toBe(T.svatek);
    expect(poznamkaDna("2026-03-07")).toBe(T.vikend);
    expect(poznamkaDna("2026-03-10")).toBe("");
  });

  it("hodiny s čiarkou aj bodkou", () => {
    expect(parseHodiny(" 4,5 ")).toBe(4.5);
    expect(parseHodiny("2.25")).toBe(2.25);
    expect(parseHodiny("abc")).toBeNaN();
  });
});
