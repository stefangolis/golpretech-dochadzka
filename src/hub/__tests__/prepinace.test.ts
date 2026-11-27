import { describe, expect, it } from "vitest";
import { jeZapnuty, zapnuteModuly } from "../prepinace";

describe("prepínače modulov", () => {
  it("vypne len hodnota 0, inak je modul zapnutý", () => {
    expect(jeZapnuty(undefined)).toBe(true);
    expect(jeZapnuty("")).toBe(true);
    expect(jeZapnuty("1")).toBe(true);
    expect(jeZapnuty("ano")).toBe(true);
    expect(jeZapnuty("0")).toBe(false);
    expect(jeZapnuty(" 0 ")).toBe(false);
  });

  it("vynechá vypnuté moduly a zachová poradie", () => {
    const moduly = [{ id: "odvod" }, { id: "vozidla" }, { id: "dochadzka" }, { id: "crm" }];
    expect(
      zapnuteModuly(moduly, { odvod: true, vozidla: false, dochadzka: true, crm: false }).map(
        (m) => m.id,
      ),
    ).toEqual(["odvod", "dochadzka"]);
    expect(zapnuteModuly(moduly, {}).map((m) => m.id)).toEqual([
      "odvod",
      "vozidla",
      "dochadzka",
      "crm",
    ]);
  });
});
