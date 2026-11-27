import { env } from "../../core/config/env";
import { cs } from "../../core/i18n/cs";
import { fetchSiteLists } from "../../core/api/sharepointClient";

export type CrmListIds = {
  firmy: string;
  ponuky: string;
  objednavky: string;
  objednavkyPolozky: string;
  faktury: string;
};

const LIST_SOURCES: Array<{
  key: keyof CrmListIds;
  envName: string;
  displayName: string;
  fromEnv: () => string;
}> = [
  {
    key: "firmy",
    envName: "SHAREPOINT_LIST_CRM_FIRMY_ID",
    displayName: "CrmFirmy",
    fromEnv: () => env.sharePointListCrmFirmyId,
  },
  {
    key: "ponuky",
    envName: "SHAREPOINT_LIST_CRM_PONUKY_ID",
    displayName: "CrmPonuky",
    fromEnv: () => env.sharePointListCrmPonukyId,
  },
  {
    key: "objednavky",
    envName: "SHAREPOINT_LIST_CRM_OBJEDNAVKY_ID",
    displayName: "CrmObjednavky",
    fromEnv: () => env.sharePointListCrmObjednavkyId,
  },
  {
    key: "objednavkyPolozky",
    envName: "SHAREPOINT_LIST_CRM_OBJEDNAVKY_POLOZKY_ID",
    displayName: "CrmObjednavkyPolozky",
    fromEnv: () => env.sharePointListCrmObjednavkyPolozkyId,
  },
  {
    key: "faktury",
    envName: "SHAREPOINT_LIST_CRM_FAKTURY_ID",
    displayName: "CrmFaktury",
    fromEnv: () => env.sharePointListCrmFakturyId,
  },
];

let cachedListIds: CrmListIds | null = null;

/** ID CRM zoznamov z EAS/.env; chýbajúce sa nájdu podľa názvu na site. */
export async function getCrmListIds(accessToken: string): Promise<CrmListIds> {
  if (cachedListIds) return cachedListIds;
  if (!env.sharePointSiteId) {
    throw new Error(cs.sharepoint.chybiSiteId);
  }

  const ids: Partial<CrmListIds> = {};
  const missing = LIST_SOURCES.filter((s) => {
    const v = s.fromEnv();
    if (v) ids[s.key] = v;
    return !v;
  });

  if (missing.length) {
    const lists = await fetchSiteLists(accessToken);
    for (const s of missing) {
      const want = s.displayName.toLowerCase();
      const found = lists.find(
        (l) => l.displayName.toLowerCase() === want || l.name.toLowerCase() === want,
      );
      if (!found) {
        throw new Error(cs.sharepoint.chybiSeznam(s.envName, s.displayName));
      }
      console.log(
        `[crm] ${s.envName} chýba v konfigurácii — nájdený zoznam ${s.displayName}: ${found.id}`,
      );
      ids[s.key] = found.id;
    }
  }

  cachedListIds = ids as CrmListIds;
  return cachedListIds;
}
