import React, { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { ConfirmDialog } from "../../../core/components/ConfirmDialog";
import { useMojeOpravnenia } from "../../../core/opravnenia/useMojeOpravnenia";
import { cs } from "../i18n/cs";
import { navigationRef } from "../../../core/navigation/navigationRef";
import { colors } from "../../../core/theme";
import type { CrmFirma } from "../utils/crm";
import { CrmDomovScreen } from "./CrmDomovScreen";
import { FirmaDetailScreen } from "./FirmaDetailScreen";

export type CrmStackParamList = {
  CrmDomov: undefined;
  /** firma = záznam zo zoznamu, kým sa načíta aktuálny */
  CrmFirma: { moneyId: string; firma?: CrmFirma };
};

const Stack = createNativeStackNavigator<CrmStackParamList>();

function CrmNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="CrmDomov" component={CrmDomovScreen} />
      <Stack.Screen name="CrmFirma" component={FirmaDetailScreen} />
    </Stack.Navigator>
  );
}

/** Neotvorí modul, kým nie je známe, že používateľ má v DochadzkaOpravnenia CRM = Áno. */
export function CrmPristupGate() {
  const opravnenia = useMojeOpravnenia();
  const maCrm = opravnenia.data?.crm === true;
  const caka = !opravnenia.data && (opravnenia.isPending || opravnenia.isFetching);
  const [dialog, setDialog] = useState(false);

  useEffect(() => {
    if (caka) return;
    if (!maCrm) setDialog(true);
  }, [caka, maCrm]);

  const spatDoHubu = () => {
    setDialog(false);
    if (navigationRef.isReady()) navigationRef.navigate("Hub");
  };

  if (caka) {
    return (
      <View style={styles.boot}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }
  if (!maCrm) {
    return (
      <View style={styles.boot}>
        <ConfirmDialog
          visible={dialog}
          hideCancel
          title={cs.crm.pristup.titulek}
          message={cs.crm.pristup.text}
          confirmLabel={cs.spolecne.ok}
          onConfirm={spatDoHubu}
          onClose={spatDoHubu}
        />
      </View>
    );
  }
  return <CrmNavigator />;
}

const styles = StyleSheet.create({
  boot: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.bg,
  },
});
