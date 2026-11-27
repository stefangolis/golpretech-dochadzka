import { cs } from "../../core/i18n/cs";

export type CrmKartaKey = keyof typeof cs.crm.karty;

/** Karty modulu CRM v poradí lišty. Zobrazujú sa len aktívne; s jednou kartou sa lišta skryje. */
export const CRM_KARTY: ReadonlyArray<{ key: CrmKartaKey; aktivna: boolean }> = [
  { key: "prehled", aktivna: false },
  { key: "firmy", aktivna: true },
  { key: "obchody", aktivna: false },
  { key: "ukoly", aktivna: false },
  { key: "vice", aktivna: false },
];

export const CRM_VYCHODZIA_KARTA: CrmKartaKey = "firmy";
