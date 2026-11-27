import React from "react";
import { Pressable, Text } from "react-native";
import { ui } from "../../../../core/components/ui";
import {
  ZIADOST_DRUH_LABEL,
  ZIADOST_DRUHY,
  type ZiadostDruh,
} from "../../utils/dochadzkaZiadosti";
import { popisDruhu } from "../../utils/novaZiadost";

export function VyberDruhu({ onVyber }: { onVyber: (d: ZiadostDruh) => void }) {
  return (
    <>
      {ZIADOST_DRUHY.map((d) => (
        <Pressable key={d} style={ui.card} onPress={() => onVyber(d)}>
          <Text style={ui.cardTitle}>{ZIADOST_DRUH_LABEL[d]}</Text>
          <Text style={ui.cardMeta}>{popisDruhu(d)}</Text>
        </Pressable>
      ))}
    </>
  );
}
