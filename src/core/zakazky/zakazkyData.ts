import { env } from "../config/env";
import {
  getObjednavkaColumnMap,
  objednavkaSelectFields,
  parseObjednavkaRow,
} from "./objednavkaFields";
import { asSharePointYesNo } from "../api/listColumns";
import {
  escapeODataString,
  listAllSharePointItems,
} from "../api/sharepointClient";
import {
  getZakazkaColumnMap,
  parseZakazkaRow,
  zakazkaSelectFields,
  type ParsedZakazka,
  type ZakazkaColumnMap,
} from "./zakazkaFields";
import {
  buildPickerWorkItems,
  zakazkaLookupKey,
  zakazkyLookupMap,
  type WorkCatalog,
  type ZakazkaLookup,
} from "./workItemsPicker";

function isFilterHttpError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return msg.includes("HTTP 400") || msg.includes("HTTP 403");
}

async function listItemsWithFilterFallback(
  accessToken: string,
  listId: string,
  options: {
    filter: string;
    selectFields: string[];
    /** Áno/Nie $filter často vráti 0 riadkov bez chyby — načítaj všetko. */
    reloadAllIfEmpty?: boolean;
  },
): Promise<Array<{ id: string; fields: Record<string, unknown> }>> {
  try {
    const rows = await listAllSharePointItems(accessToken, listId, {
      filter: options.filter,
      selectFields: options.selectFields,
    });
    if (options.reloadAllIfEmpty && rows.length === 0) {
      return listAllSharePointItems(accessToken, listId, {
        selectFields: options.selectFields,
      });
    }
    return rows;
  } catch (err) {
    if (!isFilterHttpError(err)) throw err;
    return listAllSharePointItems(accessToken, listId, {
      selectFields: options.selectFields,
    });
  }
}

/**
 * Aktívne zákazky. Pozor: SharePoint cez Graph vyhodnotí `eq true` na stĺpci
 * Áno/Nie opačne (vráti položky s Nie). Preto filtrujeme `eq 1`, výsledok
 * overíme a pri akejkoľvek nezrovnalosti načítame všetko a filtrujeme v kóde.
 */
async function fetchActiveZakazkyRows(
  accessToken: string,
  cols: ZakazkaColumnMap,
): Promise<Array<{ id: string; fields: Record<string, unknown> }>> {
  const selectFields = zakazkaSelectFields(cols);
  try {
    const rows = await listAllSharePointItems(
      accessToken,
      env.sharePointListZakazkyId,
      {
        filter: `fields/${cols.stavAktivna} eq 1`,
        selectFields,
      },
    );
    const allActive =
      rows.length > 0 &&
      rows.every((r) => asSharePointYesNo(r.fields[cols.stavAktivna]));
    if (allActive) return rows;
  } catch (err) {
    if (!isFilterHttpError(err)) throw err;
  }
  const all = await listAllSharePointItems(
    accessToken,
    env.sharePointListZakazkyId,
    { selectFields },
  );
  return all.filter((r) => asSharePointYesNo(r.fields[cols.stavAktivna]));
}

async function fetchZakazkaByZakazkaId(
  accessToken: string,
  cols: ZakazkaColumnMap,
  zakazkaId: string,
): Promise<ParsedZakazka | null> {
  const id = zakazkaId.trim();
  if (!id) return null;
  const rows = await listAllSharePointItems(
    accessToken,
    env.sharePointListZakazkyId,
    {
      filter: `fields/${cols.zakazkaId} eq '${escapeODataString(id)}'`,
      selectFields: zakazkaSelectFields(cols),
    },
  );
  for (const row of rows) {
    const parsed = parseZakazkaRow(row.fields, cols);
    if (parsed.zakazkaId) return parsed;
  }
  return null;
}

/** Doplní lookup o zákazky zo záznamov, ktoré nie sú medzi aktívnymi. */
export async function enrichZakazkyLookupForEntries(
  accessToken: string,
  lookup: ZakazkaLookup,
  zakazkaIds: readonly string[],
): Promise<ZakazkaLookup> {
  const missing = [
    ...new Set(
      zakazkaIds
        .map((id) => id.trim())
        .filter((id) => id && !lookup[zakazkaLookupKey(id)]),
    ),
  ];
  if (missing.length === 0) return lookup;

  const cols = await getZakazkaColumnMap(accessToken);
  const next: ZakazkaLookup = { ...lookup };
  await Promise.all(
    missing.map(async (id) => {
      try {
        const parsed = await fetchZakazkaByZakazkaId(accessToken, cols, id);
        if (parsed?.zakazkaId) {
          next[zakazkaLookupKey(parsed.zakazkaId)] = parsed;
        }
      } catch {
        /* zostane kód cez formatEntryZakazkaLabel */
      }
    }),
  );
  return next;
}

export async function fetchWorkCatalog(
  accessToken: string,
): Promise<WorkCatalog> {
  const started = Date.now();
  const [zakCols, objCols] = await Promise.all([
    getZakazkaColumnMap(accessToken),
    getObjednavkaColumnMap(accessToken),
  ]);

  const objSelect = objednavkaSelectFields(objCols);

  const [zakazkyRows, objRows] = await Promise.all([
    fetchActiveZakazkyRows(accessToken, zakCols),
    listItemsWithFilterFallback(accessToken, env.sharePointListObjednavkyId, {
      filter: `fields/${objCols.stav} ne 'Neaktivna'`,
      selectFields: objSelect,
    }),
  ]);

  const zakazky: ParsedZakazka[] = [];
  for (const row of zakazkyRows) {
    const parsed = parseZakazkaRow(row.fields, zakCols);
    if (!parsed.zakazkaId) continue;
    zakazky.push(parsed);
  }

  const objednavky = objRows.map((row) =>
    parseObjednavkaRow(row.fields, objCols, row.id),
  );

  const pickerItems = buildPickerWorkItems(zakazky, objednavky);

  console.log(
    `[fetchWorkCatalog] zakazky=${zakazky.length} objednavky=${objRows.length} ${Date.now() - started}ms`,
  );

  return {
    pickerItems,
    zakazkyById: zakazkyLookupMap(zakazky),
  };
}

export async function fetchActiveWorkItems(accessToken: string) {
  return (await fetchWorkCatalog(accessToken)).pickerItems;
}
