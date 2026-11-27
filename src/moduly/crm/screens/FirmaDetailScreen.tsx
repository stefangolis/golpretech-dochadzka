import React, { useState } from "react";
import {
  ActivityIndicator,
  Linking,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useCrmDoklady, useCrmFirma, useCrmPolozky } from "../../hooks/useCrm";
import { usePragueToday } from "../../core/hooks/usePragueToday";
import { ui } from "../../core/components/ui";
import { cs } from "../../core/i18n/cs";
import { colors, font, spacing } from "../../core/theme";
import {
  emailUrl,
  formatCastka,
  formatDatumCrm,
  jeNeuhradena,
  jeOtvorenaObjednavka,
  jePoPlatnosti,
  navigaciaUrl,
  sumaPonuk,
  telefonUrl,
  type CrmFaktura,
  type CrmObjednavka,
  type CrmPonuka,
} from "../../utils/crm";
import type { CrmStackParamList } from "./CrmNavigator";

type Props = NativeStackScreenProps<CrmStackParamList, "CrmFirma">;

const T = cs.crm.firma;

function chybaText(e: unknown): string {
  return e instanceof Error ? e.message : String(e);
}

function formatMnozstvi(n: number, jednotka: string): string {
  const text = String(Math.round(n * 100) / 100).replace(".", ",");
  return jednotka ? `${text} ${jednotka}` : text;
}

export function FirmaDetailScreen({ navigation, route }: Props) {
  const { moneyId, firma: zoZoznamu } = route.params;
  const dnes = usePragueToday();
  const firmaQ = useCrmFirma(moneyId, zoZoznamu);
  const dokladyQ = useCrmDoklady(moneyId);
  const [obnovujem, setObnovujem] = useState(false);
  const [chybaOdkazu, setChybaOdkazu] = useState<string | null>(null);

  const firma = firmaQ.data ?? null;
  const doklady = dokladyQ.data;

  const onRefresh = async () => {
    setObnovujem(true);
    try {
      await Promise.all([firmaQ.refetch(), dokladyQ.refetch()]);
    } finally {
      setObnovujem(false);
    }
  };

  const otvor = async (url: string | null) => {
    if (!url) return;
    setChybaOdkazu(null);
    try {
      await Linking.openURL(url);
    } catch {
      setChybaOdkazu(T.nelzeOtevrit);
    }
  };

  const telUrl = firma ? telefonUrl(firma.telefon) : null;
  const mailUrl = firma ? emailUrl(firma.email) : null;
  const navUrl = firma ? navigaciaUrl(firma) : null;

  return (
    <SafeAreaView style={ui.safe} edges={["top", "left", "right"]}>
      <ScrollView
        contentContainerStyle={ui.scroll}
        refreshControl={<RefreshControl refreshing={obnovujem} onRefresh={onRefresh} />}
      >
        <View style={ui.topBar}>
          <Pressable style={ui.backBtn} onPress={() => navigation.goBack()}>
            <Text style={ui.backBtnText}>{cs.spolecne.zpet}</Text>
          </Pressable>
          <Text style={ui.topBarTitle}>{T.titulek}</Text>
          <View style={ui.backBtnPlaceholder} />
        </View>

        {firmaQ.isPending && !firma ? <ActivityIndicator color={colors.primary} /> : null}
        {firmaQ.error && !firma ? (
          <Chyba text={chybaText(firmaQ.error)} onRetry={() => void firmaQ.refetch()} />
        ) : null}
        {!firmaQ.isPending && !firmaQ.isPlaceholderData && !firmaQ.error && !firma ? (
          <Text style={ui.muted}>{T.nenalezena}</Text>
        ) : null}

        {firma ? (
          <>
            <View style={ui.card}>
              <Text style={styles.nazov}>{firma.nazov}</Text>
              {firma.ico ? <Text style={ui.cardMeta}>{T.ico(firma.ico)}</Text> : null}
              {firma.mesto ? <Text style={ui.cardMeta}>{firma.mesto}</Text> : null}
              <Text style={ui.cardMeta}>
                {firma.obchodnikMeno ? T.obchodnik(firma.obchodnikMeno) : T.bezObchodnika}
              </Text>
            </View>

            <View style={styles.tlacitka}>
              <Akcia label={T.volat} onPress={() => void otvor(telUrl)} vypnuta={!telUrl} />
              <Akcia label={T.email} onPress={() => void otvor(mailUrl)} vypnuta={!mailUrl} />
              <Akcia label={T.navigovat} onPress={() => void otvor(navUrl)} vypnuta={!navUrl} />
            </View>
            {chybaOdkazu ? <Text style={ui.error}>{chybaOdkazu}</Text> : null}

            <View style={styles.cisla}>
              <View style={[ui.card, styles.cislo]}>
                <Text style={ui.cardMeta}>{T.obratRok}</Text>
                <Text style={styles.cisloHodnota}>{formatCastka(firma.obratRokCZK)}</Text>
              </View>
              <View
                style={[
                  ui.card,
                  styles.cislo,
                  firma.neuhradenePoSplatnostiCZK > 0 && styles.cisloVarovanie,
                ]}
              >
                <Text style={ui.cardMeta}>{T.poSplatnosti}</Text>
                <Text
                  style={[
                    styles.cisloHodnota,
                    firma.neuhradenePoSplatnostiCZK > 0 && styles.cisloVarovanieText,
                  ]}
                >
                  {formatCastka(firma.neuhradenePoSplatnostiCZK)}
                </Text>
              </View>
            </View>
          </>
        ) : null}

        {dokladyQ.isPending ? <ActivityIndicator color={colors.primary} /> : null}
        {dokladyQ.error ? (
          <Chyba
            text={`${T.doklady} ${chybaText(dokladyQ.error)}`}
            onRetry={() => void dokladyQ.refetch()}
          />
        ) : null}

        {doklady ? (
          <>
            <Text style={ui.sectionTitle}>{T.nabidky}</Text>
            {doklady.ponuky.length ? (
              <>
                <Text style={ui.cardMeta}>
                  {T.nabidkyCelkem(
                    sumaPonuk(doklady.ponuky)
                      .map((s) => formatCastka(s.suma, s.mena))
                      .join(" + "),
                  )}{" "}
                  {T.bezDph}
                </Text>
                {doklady.ponuky.map((p) => (
                  <PonukaKarta key={p.id} p={p} dnes={dnes} />
                ))}
              </>
            ) : (
              <Text style={ui.muted}>{T.zadneNabidky}</Text>
            )}

            <Text style={ui.sectionTitle}>{T.objednavky}</Text>
            {doklady.objednavky.length ? (
              doklady.objednavky.map((o) => <ObjednavkaKarta key={o.id} o={o} />)
            ) : (
              <Text style={ui.muted}>{T.zadneObjednavky}</Text>
            )}

            <Text style={ui.sectionTitle}>{T.faktury}</Text>
            {doklady.faktury.length ? (
              doklady.faktury.map((f) => <FakturaKarta key={f.id} f={f} />)
            ) : (
              <Text style={ui.muted}>{T.zadneFaktury}</Text>
            )}
          </>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

function Chyba({ text, onRetry }: { text: string; onRetry: () => void }) {
  return (
    <View style={styles.chyba}>
      <Text style={ui.error} selectable>
        {text}
      </Text>
      <Pressable style={ui.secondaryBtn} onPress={onRetry}>
        <Text style={ui.secondaryBtnText}>{cs.spolecne.zkusitZnovu}</Text>
      </Pressable>
    </View>
  );
}

function Akcia({
  label,
  onPress,
  vypnuta,
}: {
  label: string;
  onPress: () => void;
  vypnuta: boolean;
}) {
  return (
    <Pressable
      style={[ui.secondaryBtn, styles.akcia, vypnuta && ui.disabled]}
      onPress={onPress}
      disabled={vypnuta}
    >
      <Text style={ui.secondaryBtnText}>{label}</Text>
    </Pressable>
  );
}

function DokladHlavicka({
  cislo,
  stav,
  suma,
  mena,
  stavVarovanie = false,
}: {
  cislo: string;
  stav: string;
  suma: number;
  mena: string;
  stavVarovanie?: boolean;
}) {
  return (
    <View style={styles.dokladRiadok}>
      <Text style={ui.cardTitle}>{cislo}</Text>
      <Text style={styles.suma}>{formatCastka(suma, mena)}</Text>
      {stav ? (
        <Text style={[ui.badge, stavVarovanie && styles.badgeVarovanie]}>{stav}</Text>
      ) : null}
    </View>
  );
}

function PonukaKarta({ p, dnes }: { p: CrmPonuka; dnes: string }) {
  const vyprsala = jePoPlatnosti(p.platnostDo, dnes);
  return (
    <View style={ui.card}>
      <DokladHlavicka
        cislo={p.cislo}
        stav={cs.crm.stav.ponuka[p.stav] ?? p.stav}
        suma={p.sumaBezDph}
        mena={p.mena}
      />
      {p.popis ? <Text style={ui.cardMeta}>{p.popis}</Text> : null}
      {p.platnostDo ? (
        <Text style={vyprsala ? ui.warnText : ui.cardMeta}>
          {vyprsala
            ? T.platnostVyprsela(formatDatumCrm(p.platnostDo))
            : T.platnostDo(formatDatumCrm(p.platnostDo))}
        </Text>
      ) : null}
    </View>
  );
}

function ObjednavkaKarta({ o }: { o: CrmObjednavka }) {
  const [rozbalena, setRozbalena] = useState(false);
  const otvorena = jeOtvorenaObjednavka(o);
  return (
    <View style={ui.card}>
      <DokladHlavicka
        cislo={o.cislo}
        stav={cs.crm.stav.objednavka[o.stav] ?? o.stav}
        suma={o.sumaBezDph}
        mena={o.mena}
      />
      {o.popis ? <Text style={ui.cardMeta}>{o.popis}</Text> : null}
      <Text style={otvorena ? styles.dodanie : ui.cardMeta}>
        {o.datumDodania ? T.dodani(formatDatumCrm(o.datumDodania)) : T.bezTerminu}
      </Text>
      {o.poznamkaExpedicie ? <Text style={ui.cardMeta}>{o.poznamkaExpedicie}</Text> : null}
      <Pressable onPress={() => setRozbalena((v) => !v)} style={styles.rozbalit}>
        <Text style={ui.backBtnText}>{rozbalena ? T.skrytPolozky : T.zobrazitPolozky}</Text>
      </Pressable>
      {rozbalena ? <PolozkyObjednavky objednavkaMoneyId={o.moneyId} mena={o.mena} /> : null}
    </View>
  );
}

function PolozkyObjednavky({
  objednavkaMoneyId,
  mena,
}: {
  objednavkaMoneyId: string;
  mena: string;
}) {
  const q = useCrmPolozky(objednavkaMoneyId);
  if (q.isPending) return <ActivityIndicator color={colors.primary} />;
  if (q.error) return <Chyba text={chybaText(q.error)} onRetry={() => void q.refetch()} />;
  if (!q.data.length) return <Text style={ui.muted}>{T.zadnePolozky}</Text>;
  return (
    <View style={styles.polozky}>
      {q.data.map((p) => (
        <View key={p.id} style={styles.polozka}>
          <Text style={styles.polozkaNazov}>{p.nazov}</Text>
          <Text style={ui.cardMeta}>
            {[
              p.katalog,
              formatMnozstvi(p.mnozstvi, p.jednotka),
              p.mnozstviZostava > 0 ? T.zbyva(formatMnozstvi(p.mnozstviZostava, p.jednotka)) : "",
              formatCastka(p.celkovaCena, mena),
            ]
              .filter(Boolean)
              .join(" · ")}
          </Text>
        </View>
      ))}
    </View>
  );
}

function FakturaKarta({ f }: { f: CrmFaktura }) {
  const poSplatnosti = f.stav === "PoSplatnosti";
  return (
    <View style={[ui.card, poSplatnosti && styles.kartaVarovanie]}>
      <DokladHlavicka
        cislo={f.cislo}
        stav={cs.crm.stav.faktura[f.stav] ?? f.stav}
        suma={f.sumaBezDph}
        mena={f.mena}
        stavVarovanie={poSplatnosti}
      />
      {f.datumVystavenia ? (
        <Text style={ui.cardMeta}>{T.vystaveno(formatDatumCrm(f.datumVystavenia))}</Text>
      ) : null}
      {f.datumSplatnosti ? (
        <Text style={poSplatnosti ? ui.warnText : ui.cardMeta}>
          {T.splatnost(formatDatumCrm(f.datumSplatnosti))}
        </Text>
      ) : null}
      {jeNeuhradena(f) && f.zostavaUhradit > 0 ? (
        <Text style={poSplatnosti ? ui.warnText : styles.zostava}>
          {T.zbyvaUhradit(formatCastka(f.zostavaUhradit, f.mena))}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  nazov: { fontSize: font.xl, fontWeight: "800", color: colors.text },
  tlacitka: { flexDirection: "row", gap: spacing.xs },
  akcia: { flex: 1, paddingHorizontal: spacing.xs },
  cisla: { flexDirection: "row", gap: spacing.sm },
  cislo: { flex: 1 },
  cisloHodnota: { fontSize: font.lg, fontWeight: "800", color: colors.text },
  cisloVarovanie: { borderColor: colors.danger, backgroundColor: "#FDECEA" },
  cisloVarovanieText: { color: colors.danger },
  kartaVarovanie: { borderColor: colors.danger },
  dokladRiadok: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: spacing.xs,
  },
  suma: { fontSize: font.md, fontWeight: "700", color: colors.text, marginLeft: "auto" },
  badgeVarovanie: { color: colors.danger, backgroundColor: "#FDECEA" },
  dodanie: { fontSize: font.sm, fontWeight: "700", color: colors.primary },
  zostava: { fontSize: font.sm, fontWeight: "700", color: colors.text },
  rozbalit: { paddingVertical: spacing.xs },
  polozky: { gap: spacing.xs },
  polozka: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.xs,
  },
  polozkaNazov: { fontSize: font.sm, fontWeight: "700", color: colors.text },
  chyba: { gap: spacing.sm },
});
