import React from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { ui } from "../../../../core/components/ui";
import { formatDenKratce } from "../../../../core/i18n/datum";
import { cs } from "../../i18n/cs";
import { popisVybranychDni } from "../../utils/dochadzkaZiadosti";
import { poznamkaDna, type CasyDna } from "../../utils/novaZiadost";
import { styles } from "./styly";

const T = cs.zadosti.nova;

export function Pole({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={{ gap: 4 }}>
      <Text style={ui.cardMeta}>{label}</Text>
      {children}
    </View>
  );
}

export function VyberDniPole({
  vybrane,
  onOtvor,
}: {
  vybrane: string[];
  onOtvor: () => void;
}) {
  return (
    <Pole label={T.dny}>
      <Pressable style={styles.picker} onPress={onOtvor}>
        <Text style={[styles.pickerText, !vybrane.length && styles.pickerPlaceholder]}>
          {vybrane.length ? popisVybranychDni(vybrane) : T.vyberteDny}
        </Text>
        <Text style={styles.link}>
          {vybrane.length ? cs.kalendar.zmenitDny : cs.kalendar.vybratDny}
        </Text>
      </Pressable>
    </Pole>
  );
}

export function CasInputy({
  c,
  onChange,
}: {
  c: CasyDna;
  onChange: (z: Partial<CasyDna>) => void;
}) {
  return (
    <>
      <TextInput
        style={styles.casInput}
        value={c.od}
        onChangeText={(t) => onChange({ od: t })}
        keyboardType="numbers-and-punctuation"
        selectTextOnFocus
      />
      <Text style={ui.cardMeta}>–</Text>
      <TextInput
        style={styles.casInput}
        value={c.do}
        onChangeText={(t) => onChange({ do: t })}
        keyboardType="numbers-and-punctuation"
        selectTextOnFocus
      />
    </>
  );
}

export function DenHlavicka({ d }: { d: string }) {
  return (
    <View style={{ flex: 1 }}>
      <Text style={styles.denText}>{formatDenKratce(d)}</Text>
      {poznamkaDna(d) ? <Text style={ui.cardMeta}>{poznamkaDna(d)}</Text> : null}
    </View>
  );
}

export function OdobratTlacidlo({ onPress }: { onPress: () => void }) {
  return (
    <Pressable
      style={styles.odobrat}
      onPress={onPress}
      accessibilityLabel={T.odebratDen}
      hitSlop={8}
    >
      <Text style={styles.odobratText}>✕</Text>
    </Pressable>
  );
}
