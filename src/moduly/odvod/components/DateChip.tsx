import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { cs } from "../i18n/cs";
import { colors, font, spacing } from "../../../core/theme";
import {
  daysAgoDateOnly,
  formatDateShort,
  todayDateOnly,
} from "../../../core/utils/dates";
import { formular } from "./formularStyles";

/** Riadok dátumov: dnes, včera, predvčerom a ručný výber v kalendári. */
export function DatumRiadok({
  dateOnly,
  onSelect,
  onManual,
}: {
  dateOnly: string;
  onSelect: (dateOnly: string) => void;
  onManual: () => void;
}) {
  const today = todayDateOnly();
  const yesterday = daysAgoDateOnly(1);
  const dayBefore = daysAgoDateOnly(2);

  return (
    <View style={formular.dateRow}>
      <DateChip
        title={cs.spolecne.dnes}
        active={dateOnly === today}
        onPress={() => onSelect(today)}
      />
      <DateChip
        title={formatDateShort(yesterday)}
        active={dateOnly === yesterday}
        onPress={() => onSelect(yesterday)}
      />
      <DateChip
        title={formatDateShort(dayBefore)}
        active={dateOnly === dayBefore}
        onPress={() => onSelect(dayBefore)}
      />
      <DateChip
        title={cs.odvod.manualne}
        active={
          dateOnly !== today &&
          dateOnly !== yesterday &&
          dateOnly !== dayBefore
        }
        onPress={onManual}
        outline
      />
    </View>
  );
}

export function DateChip({
  title,
  active,
  onPress,
  outline,
}: {
  title: string;
  active: boolean;
  onPress: () => void;
  outline?: boolean;
}) {
  return (
    <Pressable
      style={[
        styles.dateChip,
        outline ? styles.dateChipOutline : styles.dateChipFill,
        active &&
          (outline ? styles.dateChipOutlineActive : styles.dateChipActive),
      ]}
      onPress={onPress}
    >
      <Text
        style={[
          styles.dateChipText,
          outline && styles.dateChipTextOutline,
          active &&
            (outline
              ? styles.dateChipTextOutlineActive
              : styles.dateChipTextActive),
        ]}
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.75}
      >
        {title}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  dateChip: {
    flex: 1,
    minHeight: 40,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 2,
    paddingVertical: spacing.xs,
  },
  dateChipFill: {
    backgroundColor: colors.primarySoft,
    borderWidth: 1,
    borderColor: colors.border,
  },
  dateChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  dateChipOutline: {
    borderWidth: 1.5,
    borderColor: colors.primary,
    backgroundColor: colors.card,
  },
  dateChipOutlineActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  dateChipText: {
    fontSize: font.xs,
    fontWeight: "700",
    color: colors.primary,
    textAlign: "center",
  },
  dateChipTextActive: { color: colors.primaryText },
  dateChipTextOutline: { color: colors.primary },
  dateChipTextOutlineActive: { color: colors.primaryText },
});
