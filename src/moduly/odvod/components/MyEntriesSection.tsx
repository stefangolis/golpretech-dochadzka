import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { EditEntryModal } from "./EditEntryModal";
import { enrichZakazkyLookupForEntries } from "../../../core/zakazky/zakazkyData";
import { useAuth } from "../../../core/auth/AuthContext";
import { useWorkCatalog } from "../../../core/zakazky/useWorkItems";
import { type ZakazkaLookup } from "../../../core/zakazky/workItemsPicker";
import { cs } from "../i18n/cs";
import { isEditableEntryDate } from "../utils/zapisDatumy";
import { colors, font, spacing } from "../../../core/theme";
import { LIMIT_MINUT } from "../utils/odvodMinuty";
import { orezDni, zoskupZapisyPodlaDna } from "../utils/odvodZapisy";
import { formatTimeEntryWorkLine } from "../utils/zaznamZakazka";
import type { TimeEntry } from "../types/timeEntry";

const COLLAPSED_COUNT = 3;

type Props = {
  entries: TimeEntry[] | undefined;
  isLoading: boolean;
  isError: boolean;
  error: unknown;
};

export function MyEntriesSection({
  entries,
  isLoading,
  isError,
  error,
}: Props) {
  const { getValidAccessToken } = useAuth();
  const T = cs.odvod;
  const workCatalogQuery = useWorkCatalog();
  const catalogLookup = workCatalogQuery.data?.zakazkyById;
  const [extraLookup, setExtraLookup] = useState<ZakazkaLookup>({});
  const [expanded, setExpanded] = useState(false);
  const [editing, setEditing] = useState<TimeEntry | null>(null);

  const zakazkyById = useMemo(
    () => ({ ...(catalogLookup ?? {}), ...extraLookup }),
    [catalogLookup, extraLookup],
  );

  useEffect(() => {
    const ids = (entries ?? []).map((e) => e.zakazkaId).filter(Boolean);
    if (ids.length === 0 || !catalogLookup) return;
    let cancelled = false;
    void (async () => {
      try {
        const token = await getValidAccessToken();
        const enriched = await enrichZakazkyLookupForEntries(
          token,
          catalogLookup,
          ids,
        );
        if (cancelled) return;
        const extras: ZakazkaLookup = {};
        for (const [key, value] of Object.entries(enriched)) {
          if (!catalogLookup[key]) extras[key] = value;
        }
        setExtraLookup(extras);
      } catch {
        /* historický názov ostane kód */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [entries, catalogLookup, getValidAccessToken]);

  const allEntries = entries ?? [];
  const dni = useMemo(() => zoskupZapisyPodlaDna(entries ?? []), [entries]);
  const visibleDni = expanded ? dni : orezDni(dni, COLLAPSED_COUNT);
  const showToggle = allEntries.length > 0;
  const toggleLabel = expanded
    ? cs.spolecne.skryt
    : allEntries.length > COLLAPSED_COUNT
      ? T.zobrazitVse(allEntries.length)
      : T.upravitZaznamy;

  return (
    <>
      <Text style={styles.sectionTitle}>{T.mojeZaznamy}</Text>
      <Text style={styles.sectionHint}>{T.posledniTyden}</Text>

      {isLoading ? (
        <ActivityIndicator color={colors.primary} />
      ) : isError ? (
        <Text style={styles.error}>
          {error instanceof Error ? error.message : T.nacteniZaznamu}
        </Text>
      ) : allEntries.length === 0 ? (
        <Text style={styles.muted}>{T.prazdne}</Text>
      ) : (
        <View style={styles.card}>
          {visibleDni.map((den) => (
            <View key={den.datum}>
              <View style={styles.dayHeader}>
                <Text style={styles.dayTitle}>{den.nadpis}</Text>
                <Text
                  style={[
                    styles.daySum,
                    den.sucetMin > LIMIT_MINUT && styles.daySumOver,
                  ]}
                >
                  {den.sucetText}
                </Text>
              </View>
              {den.zapisy.map((e) => {
                const editable = expanded && isEditableEntryDate(e.datum);
                return (
                  <Pressable
                    key={e.id}
                    disabled={!editable}
                    onPress={() => editable && setEditing(e)}
                    style={[
                      styles.entryRow,
                      styles.entryBorder,
                      editable && styles.entryRowEditable,
                    ]}
                  >
                    <Text style={styles.entryMain}>
                      {e.minuty} min
                      {e.ukon ? ` · ${e.ukon}` : ""}
                      {e.rework ? " · Rework" : ""}
                    </Text>
                    <Text style={styles.entrySub} numberOfLines={2}>
                      {formatTimeEntryWorkLine(e, zakazkyById)}
                      {e.poznamka ? ` · ${e.poznamka}` : ""}
                    </Text>
                    {editable ? (
                      <Text style={styles.entryEditHint}>{T.klepnutimUpravite}</Text>
                    ) : null}
                  </Pressable>
                );
              })}
            </View>
          ))}

          {showToggle ? (
            <Pressable
              style={styles.expandBtn}
              onPress={() => setExpanded((v) => !v)}
            >
              <Text style={styles.expandBtnText}>{toggleLabel}</Text>
            </Pressable>
          ) : null}
        </View>
      )}

      <EditEntryModal
        entry={editing}
        vsetkyZaznamy={entries}
        zakazkyById={zakazkyById}
        onClose={() => setEditing(null)}
      />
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
  sectionHint: { fontSize: font.sm, color: colors.muted, marginTop: -4 },
  muted: { fontSize: font.sm, color: colors.muted, lineHeight: 18 },
  error: { fontSize: font.sm, color: colors.danger, lineHeight: 18 },
  card: {
    backgroundColor: colors.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: "hidden",
  },
  entryRow: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    gap: 2,
  },
  entryRowEditable: {
    backgroundColor: colors.bg,
  },
  entryBorder: { borderBottomWidth: 1, borderBottomColor: colors.border },
  dayHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xs,
    backgroundColor: colors.primarySoft,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  dayTitle: { fontSize: font.md, fontWeight: "800", color: colors.text },
  daySum: { fontSize: font.sm, fontWeight: "700", color: colors.primary },
  daySumOver: { color: colors.danger },
  entryMain: { fontSize: font.md, fontWeight: "700", color: colors.text },
  entrySub: { fontSize: font.sm, color: colors.muted },
  entryEditHint: {
    fontSize: font.xs,
    color: colors.primary,
    fontWeight: "600",
    marginTop: 2,
  },
  expandBtn: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    alignItems: "center",
  },
  expandBtnText: {
    fontSize: font.md,
    fontWeight: "700",
    color: colors.primary,
  },
});
