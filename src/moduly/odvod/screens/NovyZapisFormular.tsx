import React from "react";
import {
  ActivityIndicator,
  Keyboard,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { DatumRiadok } from "../components/DateChip";
import { MinutyRiadok } from "../components/MinutyVyber";
import { ReworkRiadok } from "../components/ReworkRiadok";
import { formular } from "../components/formularStyles";
import type { NovyZapisStav } from "../hooks/useNovyZapis";
import type { useUkony } from "../hooks/useUkony";
import type { useWorkCatalog } from "../../../core/zakazky/useWorkItems";
import { cs } from "../i18n/cs";
import { colors, font, spacing } from "../../../core/theme";
import { formatDateCs } from "../../../core/utils/dates";

const T = cs.odvod;

/** Polia formulára nového zápisu (modály vykresľuje HomeScreen). */
export function NovyZapisFormular({
  f,
  workCatalogQuery,
  ukonyQuery,
  insetBottom,
}: {
  f: NovyZapisStav;
  workCatalogQuery: ReturnType<typeof useWorkCatalog>;
  ukonyQuery: ReturnType<typeof useUkony>;
  insetBottom: number;
}) {
  const { selectedItem, selectedUkon, rework, createEntry } = f;

  return (
    <>
      <Text style={[styles.sectionTitle, { marginTop: spacing.lg }]}>
        {T.novyZapis}
      </Text>

      <Text style={formular.label}>{T.datum}</Text>
      <DatumRiadok
        dateOnly={f.dateOnly}
        onSelect={f.setDateOnly}
        onManual={() => f.setCalendarOpen(true)}
      />
      <Text style={styles.dateValue}>{formatDateCs(f.dateOnly)}</Text>

      <Text style={formular.label}>{T.zakazka}</Text>
      <Pressable
        style={formular.selectBtn}
        onPress={() => f.setWorkOpen(true)}
      >
        {selectedItem ? (
          <View style={formular.selectedInline}>
            <Text style={formular.selectedLabel}>{selectedItem.label}</Text>
            {selectedItem.subtitle ? (
              <Text style={formular.selectedSub}>
                {selectedItem.subtitle}
              </Text>
            ) : null}
          </View>
        ) : (
          <Text style={formular.selectPlaceholder}>
            {cs.picker.vyberteZakazku}
          </Text>
        )}
      </Pressable>
      {workCatalogQuery.isError ? (
        <View style={styles.errorBox}>
          <Text style={formular.error} selectable>
            {workCatalogQuery.error instanceof Error
              ? workCatalogQuery.error.message
              : String(workCatalogQuery.error)}
          </Text>
          <Pressable
            style={styles.retryBtn}
            onPress={() => void workCatalogQuery.refetch()}
          >
            <Text style={styles.retryBtnText}>{cs.spolecne.zkusitZnovu}</Text>
          </Pressable>
        </View>
      ) : null}

      <Text style={formular.label}>{T.minutyLabel}</Text>
      <MinutyRiadok
        minutesRaw={f.minutesRaw}
        onChangeText={f.setMinutesRaw}
        onOpen={() => f.setMinutesOpen(true)}
      />

      <Text style={formular.label}>{T.ukon}</Text>
      <Pressable
        style={formular.selectBtn}
        onPress={() => f.setUkonOpen(true)}
      >
        <Text
          style={
            selectedUkon ? formular.selectValue : formular.selectPlaceholder
          }
        >
          {selectedUkon?.nazov ?? T.vyberteUkon}
        </Text>
      </Pressable>
      {ukonyQuery.isError ? (
        <View style={styles.errorBox}>
          <Text style={formular.error} selectable>
            {ukonyQuery.error instanceof Error
              ? ukonyQuery.error.message
              : String(ukonyQuery.error)}
          </Text>
          <Pressable
            style={styles.retryBtn}
            onPress={() => void ukonyQuery.refetch()}
          >
            <Text style={styles.retryBtnText}>{cs.spolecne.zkusitZnovu}</Text>
          </Pressable>
        </View>
      ) : null}

      <ReworkRiadok value={rework} onValueChange={f.setRework} />

      <Text style={formular.label}>{T.poznamka}{rework ? " *" : ""}</Text>
      <TextInput
        style={[formular.input, formular.noteInput]}
        value={f.note}
        onChangeText={f.setNote}
        placeholder={rework ? T.poznamkaPovinna : T.poznamkaVolitelna}
        placeholderTextColor={colors.muted}
        multiline
      />

      {f.formError ? (
        <Text style={formular.error} selectable>
          {f.formError}
        </Text>
      ) : null}
      {f.successMsg ? (
        <Text style={styles.success}>{f.successMsg}</Text>
      ) : null}

      <Pressable
        style={[
          styles.submitBtn,
          { marginBottom: insetBottom + spacing.sm },
          createEntry.isPending && styles.submitDisabled,
        ]}
        disabled={createEntry.isPending}
        onPress={() => {
          Keyboard.dismiss();
          void f.onSubmit();
        }}
      >
        {createEntry.isPending ? (
          <ActivityIndicator color={colors.primaryText} />
        ) : (
          <Text style={styles.submitText}>{T.ulozitZapis}</Text>
        )}
      </Pressable>
    </>
  );
}

const styles = StyleSheet.create({
  sectionTitle: {
    fontSize: font.lg,
    fontWeight: "800",
    color: colors.text,
    marginTop: spacing.sm,
  },
  dateValue: {
    fontSize: font.md,
    fontWeight: "600",
    color: colors.text,
  },
  errorBox: { gap: spacing.sm },
  retryBtn: {
    alignSelf: "flex-start",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  retryBtnText: {
    fontSize: font.sm,
    fontWeight: "700",
    color: colors.primary,
  },
  success: {
    fontSize: font.md,
    color: colors.success,
    fontWeight: "700",
  },
  submitBtn: {
    marginTop: spacing.md,
    minHeight: 48,
    borderRadius: 12,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  submitDisabled: { opacity: 0.7 },
  submitText: {
    color: colors.primaryText,
    fontSize: font.lg,
    fontWeight: "800",
  },
});
