import React, { useEffect, useMemo, useState } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { ConfirmDialog } from "../../../core/components/ConfirmDialog";
import { FormScrollView } from "../../../core/components/FormScrollView";
import { VyberDniKalendarModal } from "../components/VyberDniKalendarModal";
import { usePragueToday } from "../../../core/hooks/usePragueToday";
import { useMojeOpravnenia } from "../../../core/opravnenia/useMojeOpravnenia";
import { DEFAULT_DENNY_FOND_HOD } from "../../../core/opravnenia/opravnenia";
import { ui } from "../../../core/components/ui";
import {
  CHYBA_BEZ_NADRIADENEHO,
  useMojeZiadosti,
  useVytvorZiadost,
} from "../hooks/useDochadzkaZiadosti";
import { cs } from "../i18n/cs";
import { formatDenKratce } from "../../../core/i18n/datum";
import { colors, spacing } from "../../../core/theme";
import {
  AUTO_SCHVALENE_DRUHY,
  hodinyDovolenky,
  lenPracovneDniDruhu,
  obsadeneDni,
  parseCasHHMM,
  povolenyRozsah,
  ZIADOST_DRUH_LABEL,
  type CastDna,
  type DenCasu,
  type DenNahradnehoVolna,
  type NovaZiadostVstup,
  type ZiadostDruh,
} from "../utils/dochadzkaZiadosti";
import {
  PREDVOLENE_CASY,
  PREDVOLENE_NV,
  parseHodiny,
  type CasyDna,
  type NvDna,
} from "../utils/novaZiadost";
import type { PravidlaVyberu } from "../utils/vyberDni";
import type { DochadzkaStackParamList } from "./DochadzkaNavigator";
import {
  SekciaCasy,
  SekciaDovolenka,
  SekciaNahradneVolno,
  SekciaSpatnaPritomnost,
} from "./novaZiadost/Sekcie";
import { VyberDruhu } from "./novaZiadost/VyberDruhu";

type Props = NativeStackScreenProps<DochadzkaStackParamList, "DochadzkaNovaZiadost">;

const T = cs.zadosti.nova;

export function NovaZiadostScreen({ navigation }: Props) {
  const dnes = usePragueToday();
  const opravnenia = useMojeOpravnenia();
  const mojeZiadosti = useMojeZiadosti();
  const vytvor = useVytvorZiadost();
  const fond = opravnenia.data?.dennyFondHod ?? DEFAULT_DENNY_FOND_HOD;
  const bezNadriadeneho = !!opravnenia.data && !opravnenia.data.nadriadenyEmail;

  const [druh, setDruh] = useState<ZiadostDruh | null>(null);
  const [vybrane, setVybrane] = useState<string[]>([]);
  const [casy, setCasy] = useState<Record<string, CasyDna>>({});
  const [spolocnyCas, setSpolocnyCas] = useState(false);
  const [spolocne, setSpolocne] = useState<CasyDna>(PREDVOLENE_CASY);
  const [castiDna, setCastiDna] = useState<Record<string, CastDna>>({});
  const [nv, setNv] = useState<Record<string, NvDna>>({});
  const [poznamka, setPoznamka] = useState("");
  const [dovod, setDovod] = useState("");
  const [kalendarOpen, setKalendarOpen] = useState(false);
  const [chyba, setChyba] = useState<string | null>(null);
  const [hotovo, setHotovo] = useState<{ title: string; message: string } | null>(null);

  const sCasom = druh === "SluzobnaCesta" || druh === "HomeOffice";

  const vyberDruh = (d: ZiadostDruh) => {
    setDruh(d);
    setVybrane([]);
    setCasy({});
    setSpolocnyCas(false);
    setSpolocne(PREDVOLENE_CASY);
    setCastiDna({});
    setNv({});
    setPoznamka("");
    setDovod("");
    setChyba(null);
    vytvor.reset();
  };

  useEffect(
    () => setChyba(null),
    [vybrane, casy, spolocnyCas, spolocne, castiDna, nv, poznamka, dovod],
  );

  const obsadene = useMemo(() => obsadeneDni(mojeZiadosti.data ?? []), [mojeZiadosti.data]);

  const pravidla = useMemo<PravidlaVyberu | null>(() => {
    if (!druh) return null;
    return {
      ...povolenyRozsah(druh, dnes),
      obsadene,
      lenPracovne: lenPracovneDniDruhu(druh),
      rozsahLenPracovne: druh === "HomeOffice",
    };
  }, [druh, dnes, obsadene]);

  const casDna = (d: string): CasyDna => casy[d] ?? PREDVOLENE_CASY;
  const castDna = (d: string): CastDna => castiDna[d] ?? "Cely";
  const nvDna = (d: string): NvDna => nv[d] ?? PREDVOLENE_NV;

  const upravCas = (d: string, zmena: Partial<CasyDna>) =>
    setCasy((prev) => ({ ...prev, [d]: { ...(prev[d] ?? PREDVOLENE_CASY), ...zmena } }));
  const upravNv = (d: string, zmena: Partial<NvDna>) =>
    setNv((prev) => ({ ...prev, [d]: { ...(prev[d] ?? PREDVOLENE_NV), ...zmena } }));
  const odober = (d: string) => setVybrane((prev) => prev.filter((x) => x !== d));

  const zapniSpolocnyCas = (v: boolean) => {
    if (v && vybrane[0]) setSpolocne(casDna(vybrane[0]));
    setSpolocnyCas(v);
  };

  const hodinyDovolenkySpolu = useMemo(
    () =>
      druh === "Dovolenka"
        ? hodinyDovolenky(
            vybrane.map((d) => ({ datum: d, castDna: castiDna[d] ?? "Cely" })),
            fond,
          )
        : 0,
    [castiDna, druh, fond, vybrane],
  );

  const zostavCasy = (): DenCasu[] | string => {
    const out: DenCasu[] = [];
    for (const d of vybrane) {
      const c = sCasom && spolocnyCas ? spolocne : casDna(d);
      const a = parseCasHHMM(c.od);
      const b = parseCasHHMM(c.do);
      if (a === null || b === null) return cs.zadosti.chyby.neplatnyCas(formatDenKratce(d));
      out.push({ datum: d, odMin: a, doMin: b });
    }
    return out;
  };

  const zostavVstup = (): NovaZiadostVstup | string => {
    if (!vybrane.length) return cs.zadosti.chyby.vyberteDen;
    switch (druh) {
      case "SluzobnaCesta":
      case "HomeOffice":
      case "SpatnaPritomnost": {
        const dni = zostavCasy();
        if (typeof dni === "string") return dni;
        if (druh === "SluzobnaCesta") return { druh, dni, poznamka };
        if (druh === "HomeOffice") return { druh, dni };
        return { druh, dni, dovod };
      }
      case "Dovolenka":
        return { druh, dni: vybrane.map((d) => ({ datum: d, castDna: castDna(d) })) };
      case "NahradneVolno": {
        const dni: DenNahradnehoVolna[] = [];
        for (const d of vybrane) {
          const v = nvDna(d);
          const h = parseHodiny(v.hodiny);
          if (!v.celyDen && !(h > 0)) return T.zadejteHodiny(formatDenKratce(d));
          dni.push({ datum: d, celyDen: v.celyDen, hodiny: v.celyDen ? fond : h });
        }
        return { druh, dni };
      }
      default:
        return T.vyberteDruh;
    }
  };

  const odoslat = () => {
    if (bezNadriadeneho) {
      setChyba(CHYBA_BEZ_NADRIADENEHO);
      return;
    }
    const vstup = zostavVstup();
    if (typeof vstup === "string") {
      setChyba(vstup);
      return;
    }
    vytvor.mutate(
      { vstup, dnes },
      {
        onSuccess: () => {
          const auto = AUTO_SCHVALENE_DRUHY.has(vstup.druh);
          setHotovo({
            title: auto ? T.zapsanoTitulek : T.odeslanoTitulek,
            message: auto ? T.zapsanoText(ZIADOST_DRUH_LABEL[vstup.druh]) : T.odeslanoText,
          });
        },
      },
    );
  };

  const otvorKalendar = () => setKalendarOpen(true);

  let formular: React.ReactNode = null;
  if (druh === "SluzobnaCesta" || druh === "HomeOffice") {
    formular = (
      <SekciaCasy
        druh={druh}
        vybrane={vybrane}
        onOtvorKalendar={otvorKalendar}
        odober={odober}
        poznamka={poznamka}
        setPoznamka={setPoznamka}
        spolocnyCas={spolocnyCas}
        zapniSpolocnyCas={zapniSpolocnyCas}
        spolocne={spolocne}
        upravSpolocne={(z) => setSpolocne((p) => ({ ...p, ...z }))}
        casDna={casDna}
        upravCas={upravCas}
      />
    );
  } else if (druh === "SpatnaPritomnost") {
    formular = (
      <SekciaSpatnaPritomnost
        vybrane={vybrane}
        onOtvorKalendar={otvorKalendar}
        odober={odober}
        casDna={casDna}
        upravCas={upravCas}
        dovod={dovod}
        setDovod={setDovod}
      />
    );
  } else if (druh === "Dovolenka") {
    formular = (
      <SekciaDovolenka
        vybrane={vybrane}
        onOtvorKalendar={otvorKalendar}
        odober={odober}
        castDna={castDna}
        nastavCastDna={(d, c) => setCastiDna((prev) => ({ ...prev, [d]: c }))}
        hodinySpolu={hodinyDovolenkySpolu}
      />
    );
  } else if (druh === "NahradneVolno") {
    formular = (
      <SekciaNahradneVolno
        vybrane={vybrane}
        onOtvorKalendar={otvorKalendar}
        odober={odober}
        nvDna={nvDna}
        upravNv={upravNv}
        fond={fond}
      />
    );
  }

  const zobrazChyba = chyba ?? (vytvor.error instanceof Error ? vytvor.error.message : null);

  return (
    <SafeAreaView style={ui.safe} edges={["top", "left", "right"]}>
      <FormScrollView contentContainerStyle={ui.scroll}>
        <View style={ui.topBar}>
          <Pressable
            style={ui.backBtn}
            onPress={() => (druh ? setDruh(null) : navigation.goBack())}
          >
            <Text style={ui.backBtnText}>{cs.spolecne.zpet}</Text>
          </Pressable>
          <Text style={ui.topBarTitle}>{druh ? ZIADOST_DRUH_LABEL[druh] : T.titulek}</Text>
          <View style={ui.backBtnPlaceholder} />
        </View>

        {opravnenia.isLoading ? <ActivityIndicator color={colors.primary} /> : null}
        {bezNadriadeneho ? (
          <View style={ui.card}>
            <Text style={[ui.cardTitle, { color: colors.danger }]}>{CHYBA_BEZ_NADRIADENEHO}</Text>
            <Text style={ui.muted}>{T.nelzeOdeslat}</Text>
          </View>
        ) : null}

        {!druh ? (
          <VyberDruhu onVyber={vyberDruh} />
        ) : (
          <>
            {formular}
            {zobrazChyba ? (
              <Text style={ui.error} selectable>
                {zobrazChyba}
              </Text>
            ) : null}
            <Pressable
              style={[
                ui.primaryBtn,
                { marginTop: spacing.md },
                (vytvor.isPending || bezNadriadeneho) && ui.disabled,
              ]}
              disabled={vytvor.isPending || bezNadriadeneho}
              onPress={odoslat}
            >
              {vytvor.isPending ? (
                <ActivityIndicator color={colors.primaryText} />
              ) : (
                <Text style={ui.primaryBtnText}>
                  {AUTO_SCHVALENE_DRUHY.has(druh) ? T.zapsat : T.odeslatKeSchvaleni}
                </Text>
              )}
            </Pressable>
          </>
        )}
      </FormScrollView>

      <ConfirmDialog
        visible={!!hotovo}
        hideCancel
        title={hotovo?.title ?? ""}
        message={hotovo?.message}
        confirmLabel={cs.spolecne.ok}
        onConfirm={() => {
          setHotovo(null);
          navigation.goBack();
        }}
        onClose={() => {
          setHotovo(null);
          navigation.goBack();
        }}
      />

      {druh && pravidla ? (
        <VyberDniKalendarModal
          visible={kalendarOpen}
          vybrane={vybrane}
          pravidla={pravidla}
          vychodziDen={dnes}
          title={ZIADOST_DRUH_LABEL[druh]}
          onConfirm={setVybrane}
          onClose={() => setKalendarOpen(false)}
        />
      ) : null}
    </SafeAreaView>
  );
}
