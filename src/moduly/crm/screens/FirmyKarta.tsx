import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { BottomSheetModal } from "../../core/components/BottomSheetModal";
import { useCrmFirmy, useCrmObchodnici, useCrmPouzivatel } from "../../hooks/useCrm";
import { cs } from "../../core/i18n/cs";
import { colors, font, spacing } from "../../core/theme";
import {
  formatCastka,
  formatDatumCrm,
  type CrmFirma,
  type CrmRozsah,
} from "../../utils/crm";
import { ui } from "../../core/components/ui";

const T = cs.crm.firmy;
const HLADANIE_ONESKORENIE_MS = 350;

type Props = {
  onOtvorFirmu: (firma: CrmFirma) => void;
};

function chybaText(e: unknown): string {
  return e instanceof Error ? e.message : String(e);
}

function Chip({
  label,
  aktivny,
  onPress,
}: {
  label: string;
  aktivny: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable style={[styles.chip, aktivny && styles.chipAktivny]} onPress={onPress}>
      <Text style={[styles.chipText, aktivny && styles.chipTextAktivny]}>{label}</Text>
    </Pressable>
  );
}

export function FirmyKarta({ onOtvorFirmu }: Props) {
  const { rola } = useCrmPouzivatel();
  const jeRiaditel = rola === "Riaditel";
  const obchodnici = useCrmObchodnici();

  const [hladanieVstup, setHladanieVstup] = useState("");
  const [hladanie, setHladanie] = useState("");
  const [rozsah, setRozsah] = useState<CrmRozsah>({ typ: "vsetci" });
  const [poSplatnosti, setPoSplatnosti] = useState(false);
  const [bezKontaktu, setBezKontaktu] = useState(false);
  const [vyberObchodnika, setVyberObchodnika] = useState(false);
  const [obnovujem, setObnovujem] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setHladanie(hladanieVstup.trim()), HLADANIE_ONESKORENIE_MS);
    return () => clearTimeout(t);
  }, [hladanieVstup]);

  const q = useCrmFirmy({
    rozsah: jeRiaditel ? rozsah : { typ: "moje" },
    poSplatnosti,
    bezKontaktu,
    hladanie,
  });
  const firmy = useMemo(() => q.data?.pages.flatMap((p) => p.firmy) ?? [], [q.data]);

  const nazovRozsahu = (() => {
    switch (rozsah.typ) {
      case "vsetci":
        return T.vsichni;
      case "moje":
        return T.filtrMoje;
      case "bezObchodnika":
        return T.bezObchodnika;
      case "obchodnik":
        return obchodnici.data?.find((o) => o.email === rozsah.email)?.meno ?? rozsah.email;
    }
  })();

  const zvolRozsah = (r: CrmRozsah) => {
    setRozsah(r);
    setVyberObchodnika(false);
  };

  const onRefresh = async () => {
    setObnovujem(true);
    try {
      await q.refetch();
    } finally {
      setObnovujem(false);
    }
  };

  const hlavicka = (
    <View style={styles.hlavicka}>
      <TextInput
        style={styles.input}
        value={hladanieVstup}
        onChangeText={setHladanieVstup}
        placeholder={T.hledat}
        placeholderTextColor={colors.muted}
        autoCorrect={false}
        autoCapitalize="none"
        returnKeyType="search"
        clearButtonMode="while-editing"
      />
      {hladanie ? <Text style={ui.muted}>{T.hledaniNapoveda}</Text> : null}
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={styles.chipy}>
          {jeRiaditel ? (
            <>
              <Chip
                label={T.filtrMoje}
                aktivny={rozsah.typ === "moje"}
                onPress={() => setRozsah(rozsah.typ === "moje" ? { typ: "vsetci" } : { typ: "moje" })}
              />
              <Chip
                label={`${T.obchodnik(nazovRozsahu)} ▾`}
                aktivny={rozsah.typ === "obchodnik" || rozsah.typ === "bezObchodnika"}
                onPress={() => setVyberObchodnika(true)}
              />
            </>
          ) : null}
          <Chip
            label={T.filtrPoSplatnosti}
            aktivny={poSplatnosti}
            onPress={() => setPoSplatnosti((v) => !v)}
          />
          <Chip
            label={T.filtrBezKontaktu}
            aktivny={bezKontaktu}
            onPress={() => setBezKontaktu((v) => !v)}
          />
        </View>
      </ScrollView>
    </View>
  );

  return (
    <>
      {hlavicka}
      <FlatList
        data={firmy}
        keyExtractor={(f) => f.id}
        contentContainerStyle={styles.zoznam}
        keyboardShouldPersistTaps="handled"
        refreshControl={<RefreshControl refreshing={obnovujem} onRefresh={onRefresh} />}
        onEndReachedThreshold={0.5}
        onEndReached={() => {
          if (q.hasNextPage && !q.isFetchingNextPage) void q.fetchNextPage();
        }}
        renderItem={({ item }) => (
          <FirmaRiadok
            firma={item}
            ukazObchodnika={jeRiaditel && rozsah.typ !== "moje"}
            onPress={() => onOtvorFirmu(item)}
          />
        )}
        ListEmptyComponent={
          q.isPending ? (
            <ActivityIndicator color={colors.primary} />
          ) : q.error ? null : (
            <Text style={ui.muted}>{T.prazdne}</Text>
          )
        }
        ListFooterComponent={
          <>
            {q.error ? (
              <View style={styles.chyba}>
                <Text style={ui.error} selectable>
                  {chybaText(q.error)}
                </Text>
                <Pressable style={ui.secondaryBtn} onPress={() => void q.refetch()}>
                  <Text style={ui.secondaryBtnText}>{cs.spolecne.zkusitZnovu}</Text>
                </Pressable>
              </View>
            ) : null}
            {q.isFetchingNextPage ? <Text style={ui.muted}>{T.nacitamDalsi}</Text> : null}
          </>
        }
      />

      <BottomSheetModal
        visible={vyberObchodnika}
        title={T.vyberObchodnika}
        onClose={() => setVyberObchodnika(false)}
        tall
      >
        <ScrollView keyboardShouldPersistTaps="handled">
          <MoznostObchodnika
            label={T.vsichni}
            zvolena={rozsah.typ === "vsetci"}
            onPress={() => zvolRozsah({ typ: "vsetci" })}
          />
          <MoznostObchodnika
            label={T.filtrMoje}
            zvolena={rozsah.typ === "moje"}
            onPress={() => zvolRozsah({ typ: "moje" })}
          />
          <MoznostObchodnika
            label={T.bezObchodnika}
            zvolena={rozsah.typ === "bezObchodnika"}
            onPress={() => zvolRozsah({ typ: "bezObchodnika" })}
          />
          {obchodnici.isPending ? <ActivityIndicator color={colors.primary} /> : null}
          {obchodnici.error ? (
            <Text style={ui.error}>{chybaText(obchodnici.error)}</Text>
          ) : null}
          {(obchodnici.data ?? []).map((o) => (
            <MoznostObchodnika
              key={o.email}
              label={o.meno}
              zvolena={rozsah.typ === "obchodnik" && rozsah.email === o.email}
              onPress={() => zvolRozsah({ typ: "obchodnik", email: o.email })}
            />
          ))}
        </ScrollView>
      </BottomSheetModal>
    </>
  );
}

function MoznostObchodnika({
  label,
  zvolena,
  onPress,
}: {
  label: string;
  zvolena: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable style={styles.moznost} onPress={onPress}>
      <Text style={[styles.moznostText, zvolena && styles.moznostZvolena]}>
        {zvolena ? "✓ " : ""}
        {label}
      </Text>
    </Pressable>
  );
}

function FirmaRiadok({
  firma,
  ukazObchodnika,
  onPress,
}: {
  firma: CrmFirma;
  ukazObchodnika: boolean;
  onPress: () => void;
}) {
  const poSplatnosti = firma.neuhradenePoSplatnostiCZK > 0;
  return (
    <Pressable style={ui.card} onPress={onPress}>
      <Text style={ui.cardTitle}>{firma.nazov}</Text>
      {firma.mesto ? <Text style={ui.cardMeta}>{firma.mesto}</Text> : null}
      {poSplatnosti ? (
        <Text style={ui.warnText}>
          {T.poSplatnosti(formatCastka(firma.neuhradenePoSplatnostiCZK))}
        </Text>
      ) : (
        <Text style={ui.cardMeta}>
          {firma.posledneRokovanie
            ? T.posledniKontakt(formatDatumCrm(firma.posledneRokovanie))
            : T.bezKontaktu}
        </Text>
      )}
      {ukazObchodnika ? (
        <Text style={ui.cardMeta}>
          {firma.obchodnikMeno ? T.obchodnik(firma.obchodnikMeno) : T.bezObchodnika}
        </Text>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  hlavicka: {
    paddingHorizontal: spacing.lg,
    gap: spacing.xs,
    paddingBottom: spacing.sm,
  },
  input: {
    minHeight: 44,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    backgroundColor: colors.card,
    paddingHorizontal: spacing.md,
    fontSize: font.md,
    color: colors.text,
  },
  chipy: { flexDirection: "row", gap: spacing.xs, paddingVertical: 2 },
  chip: {
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.card,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
  },
  chipAktivny: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
  chipText: { fontSize: font.sm, fontWeight: "700", color: colors.muted },
  chipTextAktivny: { color: colors.primary },
  zoznam: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl * 2,
    gap: spacing.sm,
  },
  chyba: { gap: spacing.sm, paddingVertical: spacing.sm },
  moznost: {
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  moznostText: { fontSize: font.md, color: colors.text },
  moznostZvolena: { fontWeight: "800", color: colors.primary },
});
