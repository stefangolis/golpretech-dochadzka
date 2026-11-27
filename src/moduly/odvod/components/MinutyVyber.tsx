import React from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { BottomSheetModal } from "../../../core/components/BottomSheetModal";
import { MINUTE_PRESETS } from "../constants/minutes";
import { cs } from "../i18n/cs";
import { colors, font, spacing } from "../../../core/theme";
import { formular } from "./formularStyles";

/** Minúty: otvorenie výberu z predvolieb a ručné zadanie. */
export function MinutyRiadok({
  minutesRaw,
  onChangeText,
  onOpen,
}: {
  minutesRaw: string;
  onChangeText: (text: string) => void;
  onOpen: () => void;
}) {
  return (
    <View style={formular.minutesRow}>
      <Pressable style={formular.minutesDropdown} onPress={onOpen}>
        <Text
          style={
            minutesRaw ? formular.selectValue : formular.selectPlaceholder
          }
        >
          {minutesRaw || cs.spolecne.vyberte}
        </Text>
      </Pressable>
      <TextInput
        style={formular.minutesManual}
        value={minutesRaw}
        onChangeText={onChangeText}
        keyboardType="number-pad"
        placeholder={cs.odvod.rucne}
        placeholderTextColor={colors.muted}
      />
    </View>
  );
}

export function MinutyVyberSheet({
  visible,
  minutesRaw,
  onSelect,
  onClose,
}: {
  visible: boolean;
  minutesRaw: string;
  onSelect: (minutesRaw: string) => void;
  onClose: () => void;
}) {
  return (
    <BottomSheetModal
      visible={visible}
      title={cs.odvod.minutyTitulek}
      onClose={onClose}
    >
      {MINUTE_PRESETS.map((m) => (
        <Pressable
          key={m}
          style={[
            styles.modalOption,
            minutesRaw === String(m) && styles.modalOptionActive,
          ]}
          onPress={() => {
            onSelect(String(m));
            onClose();
          }}
        >
          <Text
            style={[
              styles.modalOptionText,
              minutesRaw === String(m) && styles.modalOptionTextActive,
            ]}
          >
            {m}
          </Text>
        </Pressable>
      ))}
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  modalOption: {
    minHeight: 44,
    borderRadius: 10,
    paddingHorizontal: spacing.md,
    justifyContent: "center",
    backgroundColor: colors.bg,
  },
  modalOptionActive: { backgroundColor: colors.primarySoft },
  modalOptionText: { fontSize: font.lg, color: colors.text, fontWeight: "600" },
  modalOptionTextActive: { color: colors.primary },
});
