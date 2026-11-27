/**
 * Jediný vstup appky k CRM dátam. Obrazovky a hooky nevolajú Graph priamo,
 * takže úložisko (dnes SharePoint zoznamy) sa dá vymeniť len tu.
 */
export { getCrmListIds, type CrmListIds } from "./crmListy";
export {
  fetchCrmObchodnici,
  fetchFirma,
  fetchFirmaDoklady,
  fetchFirmyStrana,
  fetchPolozkyObjednavky,
  type FirmaDoklady,
  type FirmyStrana,
} from "./crmData";
