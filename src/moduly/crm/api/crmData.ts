/**
 * CRM dáta zo SharePointu (len čítanie). Filtruje sa vždy na serveri cez indexované stĺpce
 * a po stránkach – celý zoznam sa nikdy nesťahuje.
 */
import { env } from "../../../core/config/env";
import { cs } from "../i18n/cs";
import {
  crmObchodnici,
  type CrmObchodnik,
  type CrmRola,
} from "../../../core/opravnenia/opravnenia";
import {
  buildDokladyFilter,
  buildFirmaFilter,
  buildFirmyQuery,
  buildPolozkyFilter,
  FIRMY_STRANA,
  NEUHRADENE_FAKTURY,
  OTVORENE_OBJEDNAVKY,
  parseFaktura,
  parseFirma,
  parseObjednavka,
  parsePolozka,
  parsePonuka,
  zlucBezDuplicit,
  zoradFaktury,
  zoradObjednavky,
  zoradPonuky,
  type CrmFaktura,
  type CrmFirma,
  type CrmObjednavka,
  type CrmPolozka,
  type CrmPonuka,
  type FirmyFilter,
} from "../utils/crm";
import { nacitajOpravneniaZaznamy } from "../../../core/opravnenia/opravneniaData";
import { graphFetch, parseGraphErrorBody } from "../../../core/api/sharepointClient";
import { getCrmListIds } from "./crmListy";

type Row = { id: string; fields: Record<string, unknown> };
type Strana = { rows: Row[]; nextUrl: string | null };

/** Max. počet otvorených dokladov jednej firmy (stránkuje sa po 50). */
const MAX_OTVORENYCH = 200;
const POSLEDNYCH_DOKLADOV = 10;

const DOKLAD_POLIA = ["Title", "MoneyId", "Popis", "SumaBezDph", "Mena", "DatumVystavenia"];

const SELECT = {
  firmy: [
    "Title",
    "MoneyId",
    "ICO",
    "DIC",
    "Ulice",
    "Mesto",
    "PSC",
    "Stat",
    "GpsLat",
    "GpsLon",
    "Email",
    "Telefon",
    "ObchodnikMeno",
    "ObchodnikEmail",
    "PosledneRokovanie",
    "ObratRokCZK",
    "NeuhradenePoSplatnostiCZK",
    "PocetOtvorenychObjednavok",
    "PocetOtvorenychPonuk",
  ],
  ponuky: [...DOKLAD_POLIA, "PlatnostDo", "StavVybavenia"],
  objednavky: [...DOKLAD_POLIA, "DatumDodania", "PoznamkaExpedicie", "StavVybavenia"],
  polozky: [
    "Title",
    "Katalog",
    "Mnozstvi",
    "MnozstviZostava",
    "Jednotka",
    "CelkovaCena",
    "Poradie",
  ],
  faktury: [
    ...DOKLAD_POLIA,
    "DatumSplatnosti",
    "DatumUhrady",
    "ZostavaUhradit",
    "StavUhrady",
  ],
};

function chybaHttp(status: number, body: string): Error {
  if (status === 403) return new Error(cs.crm.chyby.nematePristup);
  if (status === 401) return new Error(cs.sharepoint.prihlaseniVyprslo);
  return new Error(cs.crm.chyby.http(status, parseGraphErrorBody(body)));
}

async function nacitajStranu(accessToken: string, url: string): Promise<Strana> {
  let res: Response;
  try {
    res = await graphFetch(accessToken, url, {
      headers: { Prefer: "HonorNonIndexedQueriesWarningMayFailRandomly" },
    });
  } catch {
    throw new Error(cs.spolecne.offline);
  }
  if (!res.ok) throw chybaHttp(res.status, await res.text());
  const page = (await res.json()) as {
    value?: Array<{ id?: string; fields?: Record<string, unknown> }>;
    "@odata.nextLink"?: string;
  };
  const rows: Row[] = [];
  for (const r of page.value ?? []) {
    if (r.id && r.fields) rows.push({ id: r.id, fields: r.fields });
  }
  return { rows, nextUrl: page["@odata.nextLink"] ?? null };
}

function itemsUrl(
  listId: string,
  o: { select: string[]; filter: string; orderby?: string; top: number },
): string {
  const params = [
    `$expand=fields($select=${o.select.join(",")})`,
    `$filter=${encodeURIComponent(o.filter)}`,
    ...(o.orderby ? [`$orderby=${encodeURIComponent(o.orderby)}`] : []),
    `$top=${o.top}`,
  ];
  return `https://graph.microsoft.com/v1.0/sites/${env.sharePointSiteId}/lists/${listId}/items?${params.join("&")}`;
}

/** Všetky stránky do limitu. */
async function nacitajDoLimitu(accessToken: string, url: string, limit: number): Promise<Row[]> {
  const out: Row[] = [];
  let next: string | null = url;
  while (next && out.length < limit) {
    const s: Strana = await nacitajStranu(accessToken, next);
    out.push(...s.rows);
    next = s.nextUrl;
  }
  return out.slice(0, limit);
}

export type FirmyStrana = { firmy: CrmFirma[]; nextUrl: string | null };

/** Jedna stránka firiem; `nextUrl` z predošlej stránky pokračuje v tom istom dotaze. */
export async function fetchFirmyStrana(
  accessToken: string,
  filter: FirmyFilter,
  dnesKey: string,
  nextUrl: string | null,
): Promise<FirmyStrana> {
  const { firmy } = await getCrmListIds(accessToken);
  const url =
    nextUrl ??
    itemsUrl(firmy, {
      select: SELECT.firmy,
      ...buildFirmyQuery(filter, dnesKey),
      top: FIRMY_STRANA,
    });
  const s = await nacitajStranu(accessToken, url);
  return { firmy: s.rows.map((r) => parseFirma(r.id, r.fields)), nextUrl: s.nextUrl };
}

/** Aktuálny záznam firmy (obnovenie karty); null = nenájdená alebo nie je viditeľná. */
export async function fetchFirma(
  accessToken: string,
  moneyId: string,
  rola: CrmRola,
  mojEmail: string,
): Promise<CrmFirma | null> {
  const { firmy } = await getCrmListIds(accessToken);
  const s = await nacitajStranu(
    accessToken,
    itemsUrl(firmy, {
      select: SELECT.firmy,
      filter: buildFirmaFilter(moneyId, rola, mojEmail),
      top: 1,
    }),
  );
  const r = s.rows[0];
  return r ? parseFirma(r.id, r.fields) : null;
}

export type FirmaDoklady = {
  ponuky: CrmPonuka[];
  objednavky: CrmObjednavka[];
  faktury: CrmFaktura[];
};

/**
 * Doklady firmy: otvorené ponuky, otvorené + posledné objednávky,
 * neuhradené + posledné faktúry.
 */
export async function fetchFirmaDoklady(
  accessToken: string,
  firmaMoneyId: string,
  rola: CrmRola,
  mojEmail: string,
): Promise<FirmaDoklady> {
  const ids = await getCrmListIds(accessToken);
  const filter = (stavy?: { stlpec: string; hodnoty: readonly string[] }) =>
    buildDokladyFilter(firmaMoneyId, rola, mojEmail, stavy);
  const orderby = "fields/DatumVystavenia desc";

  const [ponuky, objOtvorene, objPosledne, fakNeuhradene, fakPosledne] = await Promise.all([
    nacitajDoLimitu(
      accessToken,
      itemsUrl(ids.ponuky, {
        select: SELECT.ponuky,
        filter: filter({ stlpec: "StavVybavenia", hodnoty: ["Otvorena"] }),
        orderby,
        top: 50,
      }),
      MAX_OTVORENYCH,
    ),
    nacitajDoLimitu(
      accessToken,
      itemsUrl(ids.objednavky, {
        select: SELECT.objednavky,
        filter: filter({ stlpec: "StavVybavenia", hodnoty: OTVORENE_OBJEDNAVKY }),
        orderby,
        top: 50,
      }),
      MAX_OTVORENYCH,
    ),
    nacitajStranu(
      accessToken,
      itemsUrl(ids.objednavky, {
        select: SELECT.objednavky,
        filter: filter(),
        orderby,
        top: POSLEDNYCH_DOKLADOV,
      }),
    ),
    nacitajDoLimitu(
      accessToken,
      itemsUrl(ids.faktury, {
        select: SELECT.faktury,
        filter: filter({ stlpec: "StavUhrady", hodnoty: NEUHRADENE_FAKTURY }),
        orderby,
        top: 50,
      }),
      MAX_OTVORENYCH,
    ),
    nacitajStranu(
      accessToken,
      itemsUrl(ids.faktury, {
        select: SELECT.faktury,
        filter: filter(),
        orderby,
        top: POSLEDNYCH_DOKLADOV,
      }),
    ),
  ]);

  return {
    ponuky: zoradPonuky(ponuky.map((r) => parsePonuka(r.id, r.fields))),
    objednavky: zoradObjednavky(
      zlucBezDuplicit(
        objOtvorene.map((r) => parseObjednavka(r.id, r.fields)),
        objPosledne.rows.map((r) => parseObjednavka(r.id, r.fields)),
      ),
    ),
    faktury: zoradFaktury(
      zlucBezDuplicit(
        fakNeuhradene.map((r) => parseFaktura(r.id, r.fields)),
        fakPosledne.rows.map((r) => parseFaktura(r.id, r.fields)),
      ),
    ),
  };
}

/** Položky jednej objednávky v poradí z dokladu. */
export async function fetchPolozkyObjednavky(
  accessToken: string,
  objednavkaMoneyId: string,
): Promise<CrmPolozka[]> {
  const { objednavkyPolozky } = await getCrmListIds(accessToken);
  const rows = await nacitajDoLimitu(
    accessToken,
    itemsUrl(objednavkyPolozky, {
      select: SELECT.polozky,
      filter: buildPolozkyFilter(objednavkaMoneyId),
      top: 100,
    }),
    MAX_OTVORENYCH,
  );
  return rows
    .map((r) => parsePolozka(r.id, r.fields))
    .sort((a, b) => a.poradie - b.poradie);
}

/** Obchodníci pre filter riaditeľa (z DochadzkaOpravnenia, bez miezd a sadzieb). */
export async function fetchCrmObchodnici(accessToken: string): Promise<CrmObchodnik[]> {
  return crmObchodnici(await nacitajOpravneniaZaznamy(accessToken));
}
