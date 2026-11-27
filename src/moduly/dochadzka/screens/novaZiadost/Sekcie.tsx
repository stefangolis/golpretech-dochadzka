import React from "react";
import { Pressable, Switch, Text, TextInput, View } from "react-native";
import { ui } from "../../../../core/components/ui";
import { colors } from "../../../../core/theme";
import { cs } from "../../i18n/cs";
import {
  CAST_DNA,
  CAST_DNA_LABEL,
  formatHodiny,
  type CastDna,
} from "../../utils/dochadzkaZiadosti";
import type { CasyDna, NvDna } from "../../utils/novaZiadost";
import { CasInputy, DenHlavicka, OdobratTlacidlo, Pole, VyberDniPole } from "./Polia";
import { styles } from "./styly";

const T = cs.zadosti.nova;

type SpolocneProps = {
  vybrane: string[];
  onOtvorKalendar: () => void;
  odober: (d: string) => void;
};

/** Služobná cesta a home office: dni s časom od–do, voliteľne rovnaký čas pre všetky dni. */
export function SekciaCasy({
  druh,
  vybrane,
  onOtvorKalendar,
  odober,
  poznamka,
  setPoznamka,
  spolocnyCas,
  zapniSpolocnyCas,
  spolocne,
  upravSpolocne,
  casDna,
  upravCas,
}: SpolocneProps & {
  druh: "SluzobnaCesta" | "HomeOffice";
  poznamka: string;
  setPoznamka: (t: string) => void;
  spolocnyCas: boolean;
  zapniSpolocnyCas: (v: boolean) => void;
  spolocne: CasyDna;
  upravSpolocne: (z: Partial<CasyDna>) => void;
  casDna: (d: string) => CasyDna;
  upravCas: (d: string, z: Partial<CasyDna>) => void;
}) {
  return (
    <>
      <VyberDniPole vybrane={vybrane} onOtvor={onOtvorKalendar} />
      {druh === "SluzobnaCesta" ? (
        <Pole label={T.poznamkaNepovinna}>
          <TextInput
            style={styles.input}
            value={poznamka}
            onChangeText={setPoznamka}
            placeholderTextColor={colors.muted}
          />
        </Pole>
      ) : null}
      {vybrane.length ? (
        <>
          <View style={styles.rowBetween}>
            <Text style={ui.cardTitle}>{T.casPoDnech}</Text>
            {vybrane.length > 1 ? (
              <View style={styles.inlineSwitch}>
                <Text style={ui.cardMeta}>{T.stejnyCas}</Text>
                <Switch
                  value={spolocnyCas}
                  onValueChange={zapniSpolocnyCas}
                  trackColor={{ true: colors.primaryMuted, false: colors.border }}
                />
              </View>
            ) : null}
          </View>
          {spolocnyCas ? (
            <View style={styles.denRow}>
              <Text style={[styles.denText, { flex: 1 }]}>{T.vsechnyDny}</Text>
              <CasInputy c={spolocne} onChange={upravSpolocne} />
            </View>
          ) : null}
          {vybrane.map((d) => (
            <View key={d} style={styles.denRow}>
              <DenHlavicka d={d} />
              {spolocnyCas ? null : <CasInputy c={casDna(d)} onChange={(z) => upravCas(d, z)} />}
              <OdobratTlacidlo onPress={() => odober(d)} />
            </View>
          ))}
        </>
      ) : null}
    </>
  );
}

/** Spätná prítomnosť: príchod–odchod po dňoch a dôvod. */
export function SekciaSpatnaPritomnost({
  vybrane,
  onOtvorKalendar,
  odober,
  casDna,
  upravCas,
  dovod,
  setDovod,
}: SpolocneProps & {
  casDna: (d: string) => CasyDna;
  upravCas: (d: string, z: Partial<CasyDna>) => void;
  dovod: string;
  setDovod: (t: string) => void;
}) {
  return (
    <>
      <VyberDniPole vybrane={vybrane} onOtvor={onOtvorKalendar} />
      {vybrane.length ? (
        <>
          <View style={styles.rowBetween}>
            <Text style={ui.cardTitle}>{T.prichodOdchod}</Text>
          </View>
          {vybrane.map((d) => (
            <View key={d} style={styles.denRow}>
              <DenHlavicka d={d} />
              <CasInputy c={casDna(d)} onChange={(z) => upravCas(d, z)} />
              <OdobratTlacidlo onPress={() => odober(d)} />
            </View>
          ))}
        </>
      ) : null}
      <Pole label={T.duvod}>
        <TextInput
          style={[styles.input, styles.multiline]}
          value={dovod}
          onChangeText={setDovod}
          placeholder={T.duvodPlaceholder}
          placeholderTextColor={colors.muted}
          multiline
        />
      </Pole>
    </>
  );
}

/** Dovolenka: časť dňa po dňoch a súhrn hodín. */
export function SekciaDovolenka({
  vybrane,
  onOtvorKalendar,
  odober,
  castDna,
  nastavCastDna,
  hodinySpolu,
}: SpolocneProps & {
  castDna: (d: string) => CastDna;
  nastavCastDna: (d: string, c: CastDna) => void;
  hodinySpolu: number;
}) {
  return (
    <>
      <VyberDniPole vybrane={vybrane} onOtvor={onOtvorKalendar} />
      {vybrane.map((d) => (
        <View key={d} style={[styles.denRow, styles.denRowWrap]}>
          <View style={styles.denRowTop}>
            <DenHlavicka d={d} />
            <OdobratTlacidlo onPress={() => odober(d)} />
          </View>
          <View style={styles.chips}>
            {CAST_DNA.map((c) => (
              <Pressable
                key={c}
                style={[styles.chip, castDna(d) === c && styles.chipOn]}
                onPress={() => nastavCastDna(d, c)}
              >
                <Text style={[styles.chipText, castDna(d) === c && styles.chipTextOn]}>
                  {CAST_DNA_LABEL[c]}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      ))}
      <Text style={ui.cardMeta}>
        {vybrane.length
          ? T.dovolenaSouhrn(vybrane.length, formatHodiny(hodinySpolu))
          : null}
        {vybrane.length ? " " : null}
        {T.dovolenaPozn}
      </Text>
    </>
  );
}

/** Náhradné voľno: celý deň alebo počet hodín po dňoch. */
export function SekciaNahradneVolno({
  vybrane,
  onOtvorKalendar,
  odober,
  nvDna,
  upravNv,
  fond,
}: SpolocneProps & {
  nvDna: (d: string) => NvDna;
  upravNv: (d: string, z: Partial<NvDna>) => void;
  fond: number;
}) {
  return (
    <>
      <VyberDniPole vybrane={vybrane} onOtvor={onOtvorKalendar} />
      {vybrane.map((d) => {
        const v = nvDna(d);
        return (
          <View key={d} style={[styles.denRow, styles.denRowWrap]}>
            <View style={styles.denRowTop}>
              <DenHlavicka d={d} />
              <OdobratTlacidlo onPress={() => odober(d)} />
            </View>
            <View style={styles.rowBetweenTight}>
              <Text style={ui.cardMeta}>{T.celyDen(formatHodiny(fond))}</Text>
              <Switch
                value={v.celyDen}
                onValueChange={(c) => upravNv(d, { celyDen: c })}
                trackColor={{ true: colors.primaryMuted, false: colors.border }}
              />
            </View>
            {!v.celyDen ? (
              <View style={styles.rowBetweenTight}>
                <Text style={ui.cardMeta}>{T.pocetHodin}</Text>
                <TextInput
                  style={styles.casInput}
                  value={v.hodiny}
                  onChangeText={(t) => upravNv(d, { hodiny: t })}
                  keyboardType="decimal-pad"
                  placeholder={T.hodinyPlaceholder}
                  placeholderTextColor={colors.muted}
                />
              </View>
            ) : null}
          </View>
        );
      })}
    </>
  );
}
