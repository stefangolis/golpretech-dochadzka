import React from "react";
import { Switch, Text, View } from "react-native";
import { cs } from "../i18n/cs";
import { colors } from "../../../core/theme";
import { formular } from "./formularStyles";

export function ReworkRiadok({
  value,
  onValueChange,
}: {
  value: boolean;
  onValueChange: (value: boolean) => void;
}) {
  return (
    <View style={formular.reworkRow}>
      <Text style={formular.labelInline}>{cs.odvod.rework}</Text>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: colors.border, true: colors.primaryMuted }}
        thumbColor={value ? colors.primary : "#f4f4f4"}
      />
    </View>
  );
}
