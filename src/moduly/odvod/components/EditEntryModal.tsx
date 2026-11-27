import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Keyboard,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { BottomSheetModal } from "../../../core/components/BottomSheetModal";
import { CalendarModal } from "./CalendarModal";
import { ConfirmDialog } from "../../../core/components/ConfirmDialog";
import { FormScrollView } from "../../../core/components/FormScrollView";
import { UkonPickerModal } from "./UkonPickerModal";
import { WorkItemPickerModal } from "../../../core/zakazky/WorkItemPickerModal";
import { DatumRiadok } from "./DateChip";
import { MinutyRiadok, MinutyVyberSheet } from "./MinutyVyber";
import { ReworkRiadok } from "./ReworkRiadok";
import { formular } from "./formularStyles";
import { findUkonByNazov } from "../api/ukonFields";
import { useUpdateTimeEntry } from "../hooks/useMyEntries";
import { useUkony } from "../hooks/useUkony";
import { useWorkCatalog } from "../../../core/zakazky/useWorkItems";
import { type ZakazkaLookup } from "../../../core/zakazky/workItemsPicker";
import { cs } from "../i18n/cs";
import { isEditableEntryDate, myEntriesMinDateOnly } from "../utils/zapisDatumy";
import { colors, font, spacing } from "../../../core/theme";
import type { UkonItem } from "../types/ukon";
import { formatDateSk, todayDateOnly } from "../../../core/utils/dates";
import { skontrolujMinuty, textUpozorneniaMinut } from "../utils/odvodMinuty";
import { parseMinutes, validateTimeEntryEdit } from "../utils/validation";
import { buildSelection, workKeyFromEntry } from "../utils/upravaZapisu";
import { formatTimeEntryWorkLine } from "../utils/zaznamZakazka";
import type { TimeEntry } from "../types/timeEntry";

type UpravaZapisu = {
  id: string;
  datum: string;
  zakazkaId: string;
  cisloObjednavky: string;
  minuty: number;
  ukon: string;
  rework: boolean;
  poznamka: string;
};

export function EditEntryModal({
  entry,
  vsetkyZaznamy,
  zakazkyById,
  onClose,
}: {
  entry: TimeEntry | null;
  /** Načítané vlastné zápisy (okno 7 dní) pre súčet dňa */
  vsetkyZaznamy: TimeEntry[] | undefined;
  zakazkyById: ZakazkaLookup;
  onClose: () => void;
}) {
  const T = cs.odvod;
  const updateEntry = useUpdateTimeEntry();
  const workCatalogQuery = useWorkCatalog();
  const ukonyQuery = useUkony();
  const [upozornenie, setUpozornenie] = useState<{
    text: string;
    zmena: UpravaZapisu;
  } | null>(null);
  const [dateOnly, setDateOnly] = useState(todayDateOnly());
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [minutesRaw, setMinutesRaw] = useState("");
  const [selectedUkon, setSelectedUkon] = useState<UkonItem | null>(null);
  const [rework, setRework] = useState(false);
  const [note, setNote] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [workOpen, setWorkOpen] = useState(false);
  const [minutesOpen, setMinutesOpen] = useState(false);
  const [ukonOpen, setUkonOpen] = useState(false);

  const pickerItems = workCatalogQuery.data?.pickerItems ?? [];

  const selectedItem = useMemo(() => {
    if (!selectedKey) return null;
    return pickerItems.find((i) => i.key === selectedKey) ?? null;
  }, [selectedKey, pickerItems]);

  const validUkonNames = useMemo(
    () => ukonyQuery.data?.map((u) => u.nazov) ?? [],
    [ukonyQuery.data],
  );

  useEffect(() => {
    if (!entry) return;
    setUpozornenie(null);
    setDateOnly(entry.datum);
    setSelectedKey(workKeyFromEntry(entry));
    setMinutesRaw(String(entry.minuty));
    setRework(entry.rework);
    setNote(entry.poznamka);
    setFormError(null);

    const fromList = findUkonByNazov(ukonyQuery.data ?? [], entry.ukon);
    if (fromList) {
      setSelectedUkon(fromList);
    } else if (entry.ukon) {
      setSelectedUkon({
        id: `stored:${entry.id}`,
        nazov: entry.ukon,
        label: entry.ukon,
      } as UkonItem);
    } else {
      setSelectedUkon(null);
    }
  }, [entry, ukonyQuery.data]);

  const onSave = async () => {
    if (!entry) return;
    if (!isEditableEntryDate(entry.datum)) {
      setFormError(T.staryZaznam);
      return;
    }

    const selection = buildSelection(selectedItem, entry);

    const validationError = validateTimeEntryEdit({
      selection,
      dateOnly,
      minutesRaw,
      ukon: selectedUkon?.nazov ?? null,
      validUkonNames,
      rework,
      poznamka: note,
    });
    if (validationError) {
      setFormError(validationError);
      return;
    }

    const minuty = parseMinutes(minutesRaw);
    if (minuty == null || !selectedUkon || !selection) return;

    setFormError(null);
    const zmena: UpravaZapisu = {
      id: entry.id,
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
        zaznamy: vsetkyZaznamy,
        nacitaneOd: myEntriesMinDateOnly(),
        nacitaneDo: todayDateOnly(),
        upravovaneId: entry.id,
      }),
    );
    if (text) {
      setUpozornenie({ text, zmena });
      return;
    }
    await ulozit(zmena);
  };

  const ulozit = async (zmena: UpravaZapisu) => {
    try {
      await updateEntry.mutateAsync(zmena);
      onClose();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : String(err));
    }
  };

  const workDisplay = selectedItem ? (
    <View style={formular.selectedInline}>
      <Text style={formular.selectedLabel}>{selectedItem.label}</Text>
      {selectedItem.subtitle ? (
        <Text style={formular.selectedSub}>{selectedItem.subtitle}</Text>
      ) : null}
    </View>
  ) : entry && (entry.zakazkaId || entry.cisloObjednavky) ? (
    <Text style={formular.selectValue}>
      {formatTimeEntryWorkLine(entry, zakazkyById)}
    </Text>
  ) : (
    <Text style={formular.selectPlaceholder}>{cs.picker.vyberteZakazku}</Text>
  );

  return (
    <>
      <BottomSheetModal
        visible={entry != null}
        title={T.upravitZaznam}
        onClose={onClose}
        tall
        dismissOnBackdrop={false}
      >
        {entry ? (
          <FormScrollView contentContainerStyle={styles.editScrollContent}>
            <Text style={formular.label}>{T.datumKratky}</Text>
            <DatumRiadok
              dateOnly={dateOnly}
              onSelect={setDateOnly}
              onManual={() => setCalendarOpen(true)}
            />
            <Text style={styles.dateValue}>{formatDateSk(dateOnly)}</Text>

            <Text style={formular.label}>{T.zakazkaKratka}</Text>
            <Pressable
              style={formular.selectBtn}
              onPress={() => setWorkOpen(true)}
            >
              {workDisplay}
            </Pressable>

            <Text style={formular.label}>{T.minutyLabel}</Text>
            <MinutyRiadok
              minutesRaw={minutesRaw}
              onChangeText={setMinutesRaw}
              onOpen={() => setMinutesOpen(true)}
            />

            <Text style={formular.label}>{T.ukon}</Text>
            <Pressable
              style={formular.selectBtn}
              onPress={() => setUkonOpen(true)}
            >
              <Text
                style={
                  selectedUkon ? formular.selectValue : formular.selectPlaceholder
                }
              >
                {selectedUkon?.nazov ?? T.vyberteUkon}
              </Text>
            </Pressable>

            <ReworkRiadok value={rework} onValueChange={setRework} />

            <Text style={formular.label}>
              {rework ? T.poznamkaPovinna : T.poznamkaVolitelna}
            </Text>
            <TextInput
              style={[formular.input, formular.noteInput]}
              value={note}
              onChangeText={setNote}
              placeholder={rework ? T.poznamkaPovinna : T.poznamkaVolitelna}
              placeholderTextColor={colors.muted}
              multiline
            />

            {formError ? (
              <Text style={formular.error} selectable>
                {formError}
              </Text>
            ) : null}

            <Pressable
              style={[
                styles.saveBtn,
                updateEntry.isPending && styles.saveBtnDisabled,
              ]}
              disabled={updateEntry.isPending}
              onPress={() => {
                Keyboard.dismiss();
                void onSave();
              }}
            >
              {updateEntry.isPending ? (
                <ActivityIndicator color={colors.primaryText} />
              ) : (
                <Text style={styles.saveBtnText}>{T.ulozitZmeny}</Text>
              )}
            </Pressable>
          </FormScrollView>
        ) : null}
      </BottomSheetModal>

      <ConfirmDialog
        visible={upozornenie !== null}
        title={T.skontrolujMinuty}
        message={upozornenie?.text}
        confirmLabel={cs.spolecne.ulozit}
        cancelLabel={cs.spolecne.opravit}
        onConfirm={() => {
          const zmena = upozornenie?.zmena;
          setUpozornenie(null);
          if (zmena) void ulozit(zmena);
        }}
        onClose={() => setUpozornenie(null)}
      />

      <CalendarModal
        visible={calendarOpen}
        selected={dateOnly}
        onSelect={setDateOnly}
        onClose={() => setCalendarOpen(false)}
        minDate={myEntriesMinDateOnly()}
      />

      <WorkItemPickerModal
        visible={workOpen}
        selectedKey={selectedKey}
        onSelect={(item) => setSelectedKey(item.key)}
        onClose={() => setWorkOpen(false)}
      />

      <MinutyVyberSheet
        visible={minutesOpen}
        minutesRaw={minutesRaw}
        onSelect={setMinutesRaw}
        onClose={() => setMinutesOpen(false)}
      />

      <UkonPickerModal
        visible={ukonOpen}
        onClose={() => setUkonOpen(false)}
        ukony={ukonyQuery.data}
        isLoading={ukonyQuery.isLoading}
        isError={ukonyQuery.isError}
        error={ukonyQuery.error}
        selectedNazov={selectedUkon?.nazov ?? null}
        onSelect={setSelectedUkon}
        onRetry={() => void ukonyQuery.refetch()}
      />
    </>
  );
}

const styles = StyleSheet.create({
  dateValue: {
    fontSize: font.md,
    fontWeight: "600",
    color: colors.text,
    marginBottom: spacing.xs,
  },
  editScrollContent: { paddingBottom: spacing.xl * 3 },
  saveBtn: {
    marginTop: spacing.md,
    marginBottom: spacing.sm,
    minHeight: 48,
    borderRadius: 12,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  saveBtnDisabled: { opacity: 0.7 },
  saveBtnText: {
    color: colors.primaryText,
    fontSize: font.lg,
    fontWeight: "800",
  },
});
