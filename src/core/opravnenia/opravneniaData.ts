import { env } from "../config/env";
import { cs } from "../i18n/cs";
import {
  fetchListColumns,
  fieldString,
  requireExactColumn,
  resolveListColumnExact,
} from "../api/listColumns";
import { fetchSiteLists, listAllSharePointItems } from "../api/sharepointClient";
import { cachedValue } from "../utils/persistentCache";
import {
  parseAnoNie,
  parseCisloAleboNull,
  parseCrmRola,
  parseDatumKey,
  parseDennyFond,
  parseDochadzkaPovolena,
  vyhodnotOpravnenia,
  type MojeOpravnenia,
  type OpravnenieZaznam,
} from "./opravnenia";

export const OPRAVNENIA_CACHE_TTL_MS = 60 * 60_000;
const OPRAVNENIA_CACHE_KEY = "@dochadzka/opravnenia/v4";

const OPRAVNENIA_ENV_NAME = "SHAREPOINT_LIST_DOCHADZKA_OPRAVNENIA_ID";
const OPRAVNENIA_LIST_NAME = "DochadzkaOpravnenia";

let cachedListId: string | null = null;

/** ID zoznamu DochadzkaOpravnenia z env; ak chýba, dohľadá ho podľa názvu a vypíše do konzoly. */
async function getOpravneniaListId(accessToken: string): Promise<string> {
  if (cachedListId) return cachedListId;
  if (!env.sharePointSiteId) {
    throw new Error(cs.sharepoint.chybiSiteId);
  }
  const fromEnv = env.sharePointListDochadzkaOpravneniaId;
  if (fromEnv) {
    cachedListId = fromEnv;
    return cachedListId;
  }
  const lists = await fetchSiteLists(accessToken);
  const want = OPRAVNENIA_LIST_NAME.toLowerCase();
  const found = lists.find(
    (l) => l.displayName.toLowerCase() === want || l.name.toLowerCase() === want,
  );
  if (!found) {
    throw new Error(cs.sharepoint.chybiSeznam(OPRAVNENIA_ENV_NAME, OPRAVNENIA_LIST_NAME));
  }
  console.log(
    `[dochadzka] ${OPRAVNENIA_ENV_NAME} chýba v konfigurácii — nájdený zoznam ${OPRAVNENIA_LIST_NAME}: ${found.id}`,
  );
  cachedListId = found.id;
  return cachedListId;
}

export type OpravnenieColumnMap = {
  email: string;
  zapisBezNalepky: string;
  nadriadenyEmail: string | null;
  jeHR: string | null;
  dennyFondHod: string | null;
  dovolenkaZostatokHod: string | null;
  prescasZostatokHod: string | null;
  stavKDatumu: string | null;
  dochadzka: string | null;
  crm: string | null;
  crmRola: string | null;
  moneyMeno: string | null;
};

let cachedOpravnenieCols: OpravnenieColumnMap | null = null;

export async function getOpravnenieColumnMap(
  accessToken: string,
): Promise<OpravnenieColumnMap> {
  if (cachedOpravnenieCols) return cachedOpravnenieCols;
  const opravnenia = await getOpravneniaListId(accessToken);
  const columns = await fetchListColumns(
    accessToken,
    env.sharePointSiteId,
    opravnenia,
  );
  const L = "DochadzkaOpravnenia";
  cachedOpravnenieCols = {
    email: requireExactColumn(L, columns, ["Email", "E-mail"], "Email"),
    zapisBezNalepky: requireExactColumn(
      L,
      columns,
      ["ZapisBezNalepky", "Zápis bez nálepky"],
      "ZapisBezNalepky",
    ),
    nadriadenyEmail: resolveListColumnExact(columns, [
      "NadriadenyEmail",
      "Nadriadený email",
    ]),
    jeHR: resolveListColumnExact(columns, ["JeHR", "HR"]),
    dennyFondHod: resolveListColumnExact(columns, [
      "DennyFondHod",
      "Denný fond hod",
      "DennyFond",
    ]),
    dovolenkaZostatokHod: resolveListColumnExact(columns, ["DovolenkaZostatokHod"]),
    prescasZostatokHod: resolveListColumnExact(columns, ["PrescasZostatokHod"]),
    stavKDatumu: resolveListColumnExact(columns, ["StavKDatumu"]),
    dochadzka: resolveListColumnExact(columns, ["Dochadzka", "Docházka", "Dochádzka"]),
    crm: resolveListColumnExact(columns, ["CRM"]),
    crmRola: resolveListColumnExact(columns, ["CrmRola", "CRM rola"]),
    moneyMeno: resolveListColumnExact(columns, ["MoneyMeno", "Money meno"]),
  };
  return cachedOpravnenieCols;
}

async function loadOpravnenia(accessToken: string): Promise<OpravnenieZaznam[]> {
  const opravnenia = await getOpravneniaListId(accessToken);
  const cols = await getOpravnenieColumnMap(accessToken);
  const rows = await listAllSharePointItems(accessToken, opravnenia, {
    selectFields: [
      cols.email,
      cols.zapisBezNalepky,
      cols.nadriadenyEmail,
      cols.jeHR,
      cols.dennyFondHod,
      cols.dovolenkaZostatokHod,
      cols.prescasZostatokHod,
      cols.stavKDatumu,
      cols.dochadzka,
      cols.crm,
      cols.crmRola,
      cols.moneyMeno,
    ].filter((c): c is string => !!c),
  });
  const raw = (fields: Record<string, unknown>, col: string | null) =>
    col ? fields[col] : undefined;
  return rows
    .map((r) => ({
      email: fieldString(r.fields, cols.email),
      zapisBezNalepky: parseAnoNie(fieldString(r.fields, cols.zapisBezNalepky)),
      nadriadenyEmail: fieldString(r.fields, cols.nadriadenyEmail),
      jeHR: parseAnoNie(fieldString(r.fields, cols.jeHR)),
      dennyFondHod: parseDennyFond(raw(r.fields, cols.dennyFondHod)),
      dovolenkaZostatokHod: parseCisloAleboNull(raw(r.fields, cols.dovolenkaZostatokHod)),
      prescasZostatokHod: parseCisloAleboNull(raw(r.fields, cols.prescasZostatokHod)),
      stavKDatumu: parseDatumKey(raw(r.fields, cols.stavKDatumu)),
      dochadzka: parseDochadzkaPovolena(raw(r.fields, cols.dochadzka)),
      crm: parseAnoNie(fieldString(r.fields, cols.crm)),
      crmRola: parseCrmRola(fieldString(r.fields, cols.crmRola)),
      moneyMeno: fieldString(r.fields, cols.moneyMeno),
    }))
    .filter((z) => !!z.email);
}

/** Celý zoznam DochadzkaOpravnenia (cache 60 min, offline posledná známa hodnota). */
export async function nacitajOpravneniaZaznamy(
  accessToken: string,
): Promise<OpravnenieZaznam[]> {
  const { value } = await cachedValue(
    OPRAVNENIA_CACHE_KEY,
    OPRAVNENIA_CACHE_TTL_MS,
    () => loadOpravnenia(accessToken),
  );
  return value;
}

/**
 * Moje oprávnenia z DochadzkaOpravnenia.
 * Prázdne ZapisBezNalepky / JeHR / CRM = Nie, prázdna Dochadzka = Áno, prázdny DennyFondHod = 8.
 */
export async function nacitajMojeOpravnenia(
  accessToken: string,
  employeeEmail: string,
): Promise<MojeOpravnenia> {
  return vyhodnotOpravnenia(await nacitajOpravneniaZaznamy(accessToken), employeeEmail);
}
