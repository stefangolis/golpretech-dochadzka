import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { cs } from "../i18n/cs";
import { navigationRef } from "../../../core/navigation/navigationRef";
import { colors, font, spacing } from "../../../core/theme";
import { ui } from "../../../core/components/ui";
import { CRM_KARTY, CRM_VYCHODZIA_KARTA, type CrmKartaKey } from "./crmKarty";
import type { CrmStackParamList } from "./CrmNavigator";
import { FirmyKarta } from "./FirmyKarta";

type Props = NativeStackScreenProps<CrmStackParamList, "CrmDomov">;

export function CrmDomovScreen({ navigation }: Props) {
  const karty = CRM_KARTY.filter((k) => k.aktivna);
  const [aktivna, setAktivna] = useState<CrmKartaKey>(CRM_VYCHODZIA_KARTA);

  return (
    <SafeAreaView style={ui.safe} edges={["top", "left", "right", "bottom"]}>
      <View style={styles.header}>
        <View style={ui.topBar}>
          <Pressable
            style={ui.backBtn}
            onPress={() => navigationRef.isReady() && navigationRef.navigate("Hub")}
          >
            <Text style={ui.backBtnText}>{cs.spolecne.zpetHub}</Text>
          </Pressable>
          <Text style={ui.topBarTitle}>{cs.crm.karty[aktivna]}</Text>
          <View style={ui.backBtnPlaceholder} />
        </View>
      </View>

      <View style={styles.obsah}>
        {aktivna === "firmy" ? (
          <FirmyKarta
            onOtvorFirmu={(firma) =>
              navigation.navigate("CrmFirma", { moneyId: firma.moneyId, firma })
            }
          />
        ) : null}
      </View>

      {karty.length > 1 ? (
        <View style={styles.lista}>
          {karty.map((k) => (
            <Pressable key={k.key} style={styles.karta} onPress={() => setAktivna(k.key)}>
              <Text style={[styles.kartaText, k.key === aktivna && styles.kartaAktivna]}>
                {cs.crm.karty[k.key]}
              </Text>
            </Pressable>
          ))}
        </View>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: spacing.lg, paddingTop: spacing.md },
  obsah: { flex: 1 },
  lista: {
    flexDirection: "row",
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.card,
  },
  karta: { flex: 1, alignItems: "center", paddingVertical: spacing.sm },
  kartaText: { fontSize: font.sm, fontWeight: "700", color: colors.muted },
  kartaAktivna: { color: colors.primary },
});
