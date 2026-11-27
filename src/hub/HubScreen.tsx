import React from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useAuth } from "../core/auth/AuthContext";
import { cs } from "../core/i18n/cs";
import type { ModulPopis, StavDlazdice } from "../core/moduly/typy";
import type { RootStackParamList } from "../core/navigation/typy";
import { useMojeOpravnenia } from "../core/opravnenia/useMojeOpravnenia";
import { colors, font, spacing } from "../core/theme";
import { MODULY } from "./moduly";

const T = cs.hub;

const BEZ_STAVU: StavDlazdice = { nacitava: false, riadky: [] };

function useBezStavu(): StavDlazdice {
  return BEZ_STAVU;
}

function Dlazdica({ modul }: { modul: ModulPopis }) {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const stav = (modul.useStavDlazdice ?? useBezStavu)();

  return (
    <Pressable
      style={styles.tile}
      onPress={() => navigation.navigate(modul.route)}
    >
      <Text style={styles.tileTitle}>{modul.nazov}</Text>
      {stav.nacitava ? (
        <ActivityIndicator color={colors.primary} />
      ) : (
        stav.riadky.map((riadok, i) => (
          <Text key={i} style={styles.tileStatus}>
            {riadok}
          </Text>
        ))
      )}
    </Pressable>
  );
}

export function HubScreen() {
  const { user, signOut } = useAuth();
  const opravnenia = useMojeOpravnenia();
  const viditelne = MODULY.filter((m) => m.jeViditelny(opravnenia.data));

  return (
    <SafeAreaView style={styles.safe} edges={["top", "left", "right"]}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.hero}>
          <View style={{ flex: 1 }}>
            <Text style={styles.brand}>{cs.nazov}</Text>
            <Text style={styles.userName} numberOfLines={1}>
              {user?.displayName}
            </Text>
            <Text style={styles.userEmail} numberOfLines={1}>
              {user?.email}
            </Text>
          </View>
          <Pressable style={styles.logoutBtn} onPress={() => void signOut()}>
            <Text style={styles.logoutText}>{T.odhlasit}</Text>
          </Pressable>
        </View>

        <Text style={styles.heading}>{T.coChceteDelat}</Text>

        {viditelne.map((modul) => (
          <Dlazdica key={modul.id} modul={modul} />
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  container: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
    gap: spacing.md,
  },
  hero: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    backgroundColor: colors.card,
    borderRadius: 14,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.sm,
  },
  brand: {
    fontSize: font.xs,
    fontWeight: "700",
    color: colors.primary,
    letterSpacing: 0.8,
  },
  userName: { fontSize: font.xl, fontWeight: "800", color: colors.text },
  userEmail: { fontSize: font.sm, color: colors.primaryMuted },
  logoutBtn: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: colors.primary,
  },
  logoutText: { fontSize: font.sm, fontWeight: "700", color: colors.primary },
  heading: {
    fontSize: font.lg,
    fontWeight: "800",
    color: colors.text,
    marginTop: spacing.sm,
  },
  tile: {
    backgroundColor: colors.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    minHeight: 112,
    justifyContent: "center",
    gap: spacing.xs,
  },
  tileTitle: {
    fontSize: font.xxl,
    fontWeight: "800",
    color: colors.primary,
  },
  tileStatus: {
    fontSize: font.md,
    color: colors.muted,
    fontWeight: "600",
  },
});
