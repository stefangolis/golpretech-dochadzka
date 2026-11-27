import { useEffect, useMemo, useRef, useState } from "react";
import { AppState } from "react-native";
import type { useWorkCatalog } from "../../../core/zakazky/useWorkItems";
import { todayDateOnly } from "../../../core/utils/dates";
import { cs } from "../i18n/cs";
import type { UkonItem } from "../types/ukon";
import { myEntriesMinDateOnly } from "../utils/zapisDatumy";
import { skontrolujMinuty, textUpozorneniaMinut } from "../utils/odvodMinuty";
import { parseMinutes, validateTimeEntry } from "../utils/validation";
import { useCreateTimeEntry, type useMyEntries } from "./useMyEntries";
import type { useUkony } from "./useUkony";

const T = cs.odvod;

type NovyZapis = {
  datum: string;
  zakazkaId: string;
  cisloObjednavky: string;
  minuty: number;
  ukon: string;
  rework: boolean;
  poznamka: string;
};

/** Stav a uloženie formulára nového zápisu na úvodnej obrazovke odvodu. */
export function useNovyZapis({
  workCatalogQuery,
  ukonyQuery,
  myEntriesQuery,
}: {
  workCatalogQuery: ReturnType<typeof useWorkCatalog>;
  ukonyQuery: ReturnType<typeof useUkony>;
  myEntriesQuery: ReturnType<typeof useMyEntries>;
}) {
  const createEntry = useCreateTimeEntry();

  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [minutesRaw, setMinutesRaw] = useState("");
  const [dateOnly, setDateOnly] = useState(todayDateOnly());
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [workOpen, setWorkOpen] = useState(false);
  const [minutesOpen, setMinutesOpen] = useState(false);
  const [ukonOpen, setUkonOpen] = useState(false);
  const [selectedUkon, setSelectedUkon] = useState<UkonItem | null>(null);
  const [rework, setRework] = useState(false);
  const [note, setNote] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [upozornenie, setUpozornenie] = useState<{
    text: string;
    zapis: NovyZapis;
  } | null>(null);

  const pickerItems = workCatalogQuery.data?.pickerItems ?? [];

  const selectedItem = useMemo(() => {
    if (!selectedKey) return null;
    return pickerItems.find((i) => i.key === selectedKey) ?? null;
  }, [selectedKey, pickerItems]);

  const validUkonNames = useMemo(
    () => ukonyQuery.data?.map((u) => u.nazov) ?? [],
    [ukonyQuery.data],
  );

  // Pri návrate do appky v nový deň predvyber dnešný dátum.
  const lastDayRef = useRef(todayDateOnly());
  useEffect(() => {
    const sub = AppState.addEventListener("change", (state) => {
      if (state !== "active") return;
      const t = todayDateOnly();
      if (t !== lastDayRef.current) {
        lastDayRef.current = t;
        setDateOnly(t);
      }
    });
    return () => sub.remove();
  }, []);

  const onSubmit = async () => {
    setSuccessMsg(null);

    const selection = selectedItem
      ? selectedItem.kind === "zakazka"
        ? {
            kind: "zakazka" as const,
            zakazkaId: selectedItem.zakazkaId,
            cisloObjednavky: "" as const,
          }
        : {
            kind: "objednavka" as const,
            zakazkaId: selectedItem.zakazkaId,
            cisloObjednavky: selectedItem.cisloObjednavky,
          }
      : null;

    const error = validateTimeEntry({
      selection,
      minutesRaw,
      dateOnly,
      ukon: selectedUkon?.nazov ?? null,
      validUkonNames,
      rework,
      poznamka: note,
    });
    if (error || !selection || !selectedUkon) {
      setFormError(error ?? T.skontrolujteFormular);
      return;
    }

    const minuty = parseMinutes(minutesRaw);
    if (minuty == null) {
      setFormError(cs.odvod.validace.minuty);
      return;
    }

    setFormError(null);
    const zapis: NovyZapis = {
      datum: dateOnly,
      zakazkaId: selection.zakazkaId,
      cisloObjednavky: selection.cisloObjednavky,
      minuty,
      ukon: selectedUkon.nazov,
      rework,
      poznamka: note.trim(),
    };
    const text = textUpozorneniaMinut(
      skontrolujMinuty({
        minuty,
        datum: dateOnly,
        zaznamy: myEntriesQuery.data,
        nacitaneOd: myEntriesMinDateOnly(),
        nacitaneDo: todayDateOnly(),
      }),
    );
    if (text) {
      setUpozornenie({ text, zapis });
      return;
    }
    await ulozit(zapis);
  };

  const ulozit = async (zapis: NovyZapis) => {
    try {
      await createEntry.mutateAsync(zapis);
      setSuccessMsg(T.ulozene(zapis.minuty, zapis.ukon));
      setMinutesRaw("");
      setNote("");
      setRework(false);
      setSelectedUkon(null);
      setSelectedKey(null);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : String(err));
    }
  };

  return {
    createEntry,
    selectedKey,
    setSelectedKey,
    selectedItem,
    minutesRaw,
    setMinutesRaw,
    dateOnly,
    setDateOnly,
    calendarOpen,
    setCalendarOpen,
    workOpen,
    setWorkOpen,
    minutesOpen,
    setMinutesOpen,
    ukonOpen,
    setUkonOpen,
    selectedUkon,
    setSelectedUkon,
    rework,
    setRework,
    note,
    setNote,
    formError,
    setFormError,
    successMsg,
    setSuccessMsg,
    upozornenie,
    setUpozornenie,
    onSubmit,
    ulozit,
  };
}

export type NovyZapisStav = ReturnType<typeof useNovyZapis>;
