import { daysAgoDateOnly, todayDateOnly } from "../../../core/utils/dates";

/** Počet dní dozadu vrátane dneška (7 = posledný týždeň) — nový zápis */
export const ENTRY_DAYS_BACK = 7;

/** Moje záznamy: posledný týždeň vrátane dneška (= ENTRY_DAYS_BACK) */
export const MY_ENTRIES_DAYS_BACK = ENTRY_DAYS_BACK;

/** Najstarší dátum pre nový zápis (YYYY-MM-DD) */
export function minEntryDateOnly(): string {
  return daysAgoDateOnly(ENTRY_DAYS_BACK - 1);
}

/** Najstarší dátum v sekcii Moje záznamy */
export function myEntriesMinDateOnly(): string {
  return daysAgoDateOnly(MY_ENTRIES_DAYS_BACK - 1);
}

/** Záznam starší ako týždeň nie je editovateľný */
export function isEditableEntryDate(dateOnly: string): boolean {
  const today = todayDateOnly();
  const min = myEntriesMinDateOnly();
  return dateOnly <= today && dateOnly >= min;
}

/** Nie budúcnosť, max. 7 dní dozadu */
export function isValidEntryDate(dateOnly: string): boolean {
  const today = todayDateOnly();
  const min = minEntryDateOnly();
  return dateOnly <= today && dateOnly >= min;
}

/** Parsuje manuálny vstup RRRR-MM-DD; vráti null ak formát/ rozsah nie je OK. */
export function parseManualDateOnly(raw: string): string | null {
  const trimmed = raw.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return null;
  const [y, m, d] = trimmed.split("-").map(Number);
  const parsed = new Date(y, m - 1, d);
  if (
    parsed.getFullYear() !== y ||
    parsed.getMonth() !== m - 1 ||
    parsed.getDate() !== d
  ) {
    return null;
  }
  if (!isValidEntryDate(trimmed)) return null;
  return trimmed;
}
