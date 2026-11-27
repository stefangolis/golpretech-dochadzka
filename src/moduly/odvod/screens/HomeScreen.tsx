import React from "react";
import {
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useAuth } from "../../../core/auth/AuthContext";
import { CalendarModal } from "../components/CalendarModal";
import { ConfirmDialog } from "../../../core/components/ConfirmDialog";
import { FormScrollView } from "../../../core/components/FormScrollView";
import { cs } from "../i18n/cs";
import { MinutyVyberSheet } from "../components/MinutyVyber";
import { MyEntriesSection } from "../components/MyEntriesSection";
import { UkonPickerModal } from "../components/UkonPickerModal";
import { WorkItemPickerModal } from "../../../core/zakazky/WorkItemPickerModal";
import { useMyEntries } from "../hooks/useMyEntries";
import { useNovyZapis } from "../hooks/useNovyZapis";
import { useUkony } from "../hooks/useUkony";
import { useWorkCatalog } from "../../../core/zakazky/useWorkItems";
import type { RootStackParamList } from "../../../core/navigation/typy";
import { colors, font, spacing } from "../../../core/theme";
import { NovyZapisFormular } from "./NovyZapisFormular";

const T = cs.odvod;

export function HomeScreen() {
  const insets = useSafeAreaInsets();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { user } = useAuth();
  const workCatalogQuery = useWorkCatalog();
  const ukonyQuery = useUkony();
  const myEntriesQuery = useMyEntries();
  const f = useNovyZapis({ workCatalogQuery, ukonyQuery, myEntriesQuery });

  const onRefresh = async () => {
    await Promise.all([
      workCatalogQuery.refetch(),
      ukonyQuery.refetch(),
      myEntriesQuery.refetch(),
    ]);
  };

  const refreshing =
    workCatalogQuery.isRefetching ||
    ukonyQuery.isRefetching ||
    myEntriesQuery.isRefetching;

  const bottomPad = insets.bottom + spacing.xl * 3 + spacing.md;

  return (
    <SafeAreaView style={styles.safe} edges={["top", "left", "right"]}>
        <FormScrollView
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: bottomPad },
          ]}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        >
          <View style={styles.header}>
            <View style={styles.topBar}>
              <Pressable
                style={styles.backBtn}
                onPress={() => navigation.navigate("Hub")}
              >
                <Text style={styles.backBtnText}>{cs.spolecne.zpetHub}</Text>
              </Pressable>
              <Text style={styles.topBarTitle}>{T.titulek}</Text>
              <View style={styles.backBtnPlaceholder} />
            </View>

            {user ? (
              <Text style={styles.userHint} numberOfLines={1}>
                {user.displayName}
              </Text>
            ) : null}

            <MyEntriesSection
              entries={myEntriesQuery.data}
              isLoading={myEntriesQuery.isLoading}
              isError={myEntriesQuery.isError}
              error={myEntriesQuery.error}
            />

            <NovyZapisFormular
              f={f}
              workCatalogQuery={workCatalogQuery}
              ukonyQuery={ukonyQuery}
              insetBottom={insets.bottom}
            />
          </View>
        </FormScrollView>

      <ConfirmDialog
        visible={f.upozornenie !== null}
        title={T.skontrolujMinuty}
        message={f.upozornenie?.text}
        confirmLabel={cs.spolecne.ulozit}
        cancelLabel={cs.spolecne.opravit}
        onConfirm={() => {
          const zapis = f.upozornenie?.zapis;
          f.setUpozornenie(null);
          if (zapis) void f.ulozit(zapis);
        }}
        onClose={() => f.setUpozornenie(null)}
      />

      <CalendarModal
        visible={f.calendarOpen}
        selected={f.dateOnly}
        onSelect={f.setDateOnly}
        onClose={() => f.setCalendarOpen(false)}
      />

      <WorkItemPickerModal
        visible={f.workOpen}
        selectedKey={f.selectedKey}
        onSelect={(item) => {
          f.setSelectedKey(item.key);
          f.setSuccessMsg(null);
          f.setFormError(null);
        }}
        onClose={() => f.setWorkOpen(false)}
      />

      <MinutyVyberSheet
        visible={f.minutesOpen}
        minutesRaw={f.minutesRaw}
        onSelect={f.setMinutesRaw}
        onClose={() => f.setMinutesOpen(false)}
      />

      <UkonPickerModal
        visible={f.ukonOpen}
        onClose={() => f.setUkonOpen(false)}
        ukony={ukonyQuery.data}
        isLoading={ukonyQuery.isLoading}
        isError={ukonyQuery.isError}
        error={ukonyQuery.error}
        selectedNazov={f.selectedUkon?.nazov ?? null}
        onSelect={f.setSelectedUkon}
        onRetry={() => void ukonyQuery.refetch()}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  scrollContent: { paddingBottom: spacing.xl },
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    gap: spacing.sm,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing.xs,
  },
  backBtn: {
    minWidth: 72,
    paddingVertical: spacing.xs,
  },
  backBtnPlaceholder: { minWidth: 72 },
  backBtnText: {
    fontSize: font.md,
    fontWeight: "700",
    color: colors.primary,
  },
  topBarTitle: {
    fontSize: font.lg,
    fontWeight: "800",
    color: colors.text,
  },
  userHint: {
    fontSize: font.sm,
    color: colors.muted,
    marginBottom: spacing.xs,
  },
});
