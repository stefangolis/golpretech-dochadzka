import { useCallback, useEffect, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { formatDenKratce, formatMesicRok } from "../../core/i18n/datum";
import { nfcTagZachyteny, zaregistrujNfcPopredie } from "../../utils/nfc";

/** "St 1. 10." z YYYY-MM-DD */
export function formatDenKratko(dateKey: string): string {
  return formatDenKratce(dateKey);
}

/** "Říjen 2026" */
export function formatMesiac(year: number, month: number): string {
  return formatMesicRok(year, month);
}

/** Aktuálny čas, obnovuje sa v danom intervale. */
export function useClock(intervalMs: number): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(t);
  }, [intervalMs]);
  return now;
}

/** Kým je obrazovka aktívna, priloženie nálepky otvorí Zápis (NFC v popredí). */
export function useNfcPopredieNaZapis(): void {
  useFocusEffect(
    useCallback(() => {
      let active = true;
      let off: (() => Promise<void>) | null = null;
      void zaregistrujNfcPopredie((tagUid) => {
        nfcTagZachyteny(tagUid);
      }).then((fn) => {
        if (active) off = fn;
        else void fn();
      });
      return () => {
        active = false;
        if (off) void off();
      };
    }, []),
  );
}
