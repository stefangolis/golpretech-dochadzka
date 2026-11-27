import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

/**
 * Pravidlá importov:
 * - core importuje len core,
 * - moduly/<x> importuje len core a seba,
 * - hub importuje core, hub a vstupné body modulov (moduly/<x>/index.ts),
 * - iné súbory v src (mimo core / hub / moduly) nesmú existovať.
 */

const SRC = fileURLToPath(new URL("../..", import.meta.url));
/** Samotest nižšie obsahuje úmyselne zlé importy v reťazcoch. */
const TENTO_SUBOR = "core/__tests__/architektura.test.ts";

type Zona = { druh: "core" | "hub" | "modul" | "mimo"; modul?: string };

function zona(rel: string): Zona {
  if (rel.startsWith("core/")) return { druh: "core" };
  if (rel.startsWith("hub/")) return { druh: "hub" };
  const m = /^moduly\/([^/]+)\//.exec(rel);
  if (m) return { druh: "modul", modul: m[1] };
  return { druh: "mimo" };
}

function jeVstupModulu(rel: string): boolean {
  return /^moduly\/[^/]+\/index\.tsx?$/.test(rel);
}

const SPEC_RE =
  /(?:\bfrom\s+|\bimport\s*\(\s*|\brequire\s*\(\s*|^\s*import\s+)["'](\.{1,2}\/[^"']*)["']/gm;

function relativneImporty(obsah: string): string[] {
  return [...obsah.matchAll(SPEC_RE)].map((m) => m[1]);
}

function vyries(subory: ReadonlySet<string>, odkial: string, spec: string): string | null {
  const zaklad = path.posix.normalize(path.posix.join(path.posix.dirname(odkial), spec));
  if (zaklad.startsWith("../")) return "<mimo-src>";
  for (const pripona of ["", ".ts", ".tsx", ".d.ts", "/index.ts", "/index.tsx"]) {
    if (subory.has(zaklad + pripona)) return zaklad + pripona;
  }
  return null;
}

function povolene(odkial: string, kam: string): boolean {
  if (kam === "<mimo-src>") return true;
  const z = zona(odkial);
  const k = zona(kam);
  switch (z.druh) {
    case "core":
      return k.druh === "core";
    case "modul":
      return k.druh === "core" || (k.druh === "modul" && k.modul === z.modul);
    case "hub":
      return k.druh === "core" || k.druh === "hub" || jeVstupModulu(kam);
    case "mimo":
      return false;
  }
}

function najdiPorusenia(subory: ReadonlyMap<string, string>): string[] {
  const mena = new Set(subory.keys());
  const out: string[] = [];
  for (const [rel, obsah] of subory) {
    if (zona(rel).druh === "mimo") {
      out.push(`${rel}: súbor je mimo core / hub / moduly`);
      continue;
    }
    for (const spec of relativneImporty(obsah)) {
      const ciel = vyries(mena, rel, spec);
      if (!ciel) {
        out.push(`${rel}: import "${spec}" sa nedá nájsť`);
      } else if (!povolene(rel, ciel)) {
        out.push(`${rel}: nepovolený import "${spec}" (${ciel})`);
      }
    }
  }
  return out;
}

function nacitajSrc(): Map<string, string> {
  const out = new Map<string, string>();
  const prejdi = (dir: string) => {
    for (const e of readdirSync(path.join(SRC, dir), { withFileTypes: true })) {
      const rel = dir ? `${dir}/${e.name}` : e.name;
      if (e.isDirectory()) prejdi(rel);
      else if (/\.tsx?$/.test(e.name)) {
        out.set(rel, rel === TENTO_SUBOR ? "" : readFileSync(path.join(SRC, rel), "utf8"));
      }
    }
  };
  prejdi("");
  return out;
}

describe("architektúra importov", () => {
  it("src dodržiava hranice core / moduly / hub", () => {
    const subory = nacitajSrc();
    expect(subory.size).toBeGreaterThan(50);
    expect(najdiPorusenia(subory)).toEqual([]);
  });

  it("kontrola odhalí import medzi modulmi, z core do modulu a súbor mimo zón", () => {
    const subory = new Map([
      ["core/a.ts", 'import { b } from "../moduly/odvod/b";'],
      ["moduly/odvod/b.ts", 'import { c } from "../vozidla/c";\nimport { a } from "../../core/a";\nimport { y } from "./chyba";'],
      ["moduly/vozidla/c.ts", 'export const c = require("../odvod/b");'],
      ["moduly/vozidla/index.ts", 'import "./c";'],
      ["hub/h.ts", 'import { b } from "../moduly/odvod/b";\nimport { v } from "../moduly/vozidla";'],
      ["utils/x.ts", 'import { h } from "../hub/h";'],
    ]);
    expect(najdiPorusenia(subory)).toEqual([
      'core/a.ts: nepovolený import "../moduly/odvod/b" (moduly/odvod/b.ts)',
      'moduly/odvod/b.ts: nepovolený import "../vozidla/c" (moduly/vozidla/c.ts)',
      'moduly/odvod/b.ts: import "./chyba" sa nedá nájsť',
      'moduly/vozidla/c.ts: nepovolený import "../odvod/b" (moduly/odvod/b.ts)',
      'hub/h.ts: nepovolený import "../moduly/odvod/b" (moduly/odvod/b.ts)',
      'utils/x.ts: súbor je mimo core / hub / moduly',
    ]);
  });
});
