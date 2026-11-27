import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import {
  fetchCrmObchodnici,
  fetchFirma,
  fetchFirmaDoklady,
  fetchFirmyStrana,
  fetchPolozkyObjednavky,
} from "../api";
import { useAuth } from "../../../core/auth/AuthContext";
import type { CrmFirma, CrmRozsah } from "../utils/crm";
import { usePragueToday } from "../../../core/hooks/usePragueToday";
import { useMojeOpravnenia } from "../../../core/opravnenia/useMojeOpravnenia";

const QK = "crm";
const CRM_STALE_MS = 5 * 60_000;

/** Rola a e-mail prihláseného; `pripravene` až keď sú známe oprávnenia a CRM = Áno. */
export function useCrmPouzivatel() {
  const { user } = useAuth();
  const opravnenia = useMojeOpravnenia();
  const email = (user?.email ?? "").trim().toLowerCase();
  const crm = opravnenia.data?.crm === true;
  return {
    email,
    rola: opravnenia.data?.crmRola ?? "Obchodnik",
    crm,
    pripravene: !!email && crm,
    opravnenia,
  };
}

export type FirmyVolby = {
  rozsah: CrmRozsah;
  poSplatnosti: boolean;
  bezKontaktu: boolean;
  hladanie: string;
};

export function useCrmFirmy(volby: FirmyVolby) {
  const { getValidAccessToken } = useAuth();
  const { email, rola, pripravene } = useCrmPouzivatel();
  const dnes = usePragueToday();
  return useInfiniteQuery({
    queryKey: [QK, "firmy", email, rola, dnes, volby],
    enabled: pripravene,
    staleTime: CRM_STALE_MS,
    initialPageParam: null as string | null,
    queryFn: async ({ pageParam }) => {
      const token = await getValidAccessToken();
      return fetchFirmyStrana(token, { ...volby, rola, mojEmail: email }, dnes, pageParam);
    },
    getNextPageParam: (posledna) => posledna.nextUrl ?? undefined,
  });
}

export function useCrmFirma(moneyId: string, uvodna?: CrmFirma) {
  const { getValidAccessToken } = useAuth();
  const { email, rola, pripravene } = useCrmPouzivatel();
  return useQuery({
    queryKey: [QK, "firma", email, rola, moneyId],
    enabled: pripravene && !!moneyId,
    staleTime: CRM_STALE_MS,
    placeholderData: uvodna,
    queryFn: async () => {
      const token = await getValidAccessToken();
      return fetchFirma(token, moneyId, rola, email);
    },
  });
}

export function useCrmDoklady(firmaMoneyId: string) {
  const { getValidAccessToken } = useAuth();
  const { email, rola, pripravene } = useCrmPouzivatel();
  return useQuery({
    queryKey: [QK, "doklady", email, rola, firmaMoneyId],
    enabled: pripravene && !!firmaMoneyId,
    staleTime: CRM_STALE_MS,
    queryFn: async () => {
      const token = await getValidAccessToken();
      return fetchFirmaDoklady(token, firmaMoneyId, rola, email);
    },
  });
}

export function useCrmPolozky(objednavkaMoneyId: string | null) {
  const { getValidAccessToken } = useAuth();
  const { pripravene } = useCrmPouzivatel();
  return useQuery({
    queryKey: [QK, "polozky", objednavkaMoneyId],
    enabled: pripravene && !!objednavkaMoneyId,
    staleTime: CRM_STALE_MS,
    queryFn: async () => {
      const token = await getValidAccessToken();
      return fetchPolozkyObjednavky(token, objednavkaMoneyId!);
    },
  });
}

/** Zoznam obchodníkov – len pre riaditeľa. */
export function useCrmObchodnici() {
  const { getValidAccessToken } = useAuth();
  const { email, rola, pripravene } = useCrmPouzivatel();
  return useQuery({
    queryKey: [QK, "obchodnici", email],
    enabled: pripravene && rola === "Riaditel",
    staleTime: CRM_STALE_MS,
    queryFn: async () => {
      const token = await getValidAccessToken();
      return fetchCrmObchodnici(token);
    },
  });
}
