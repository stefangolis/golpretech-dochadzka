import { useQuery } from "@tanstack/react-query";
import { useAuth } from "../auth/AuthContext";
import { nacitajMojeOpravnenia, OPRAVNENIA_CACHE_TTL_MS } from "./opravneniaData";

/** Kľúč patrí pod "dochadzka" — zápis dochádzky invaliduje celé ["dochadzka"]. */
export function useMojeOpravnenia() {
  const { getValidAccessToken, user } = useAuth();
  const email = user?.email ?? "";
  return useQuery({
    queryKey: ["dochadzka", "opravnenia", email],
    enabled: !!email,
    staleTime: OPRAVNENIA_CACHE_TTL_MS,
    networkMode: "always",
    queryFn: async () => {
      const token = await getValidAccessToken();
      return nacitajMojeOpravnenia(token, email);
    },
  });
}
