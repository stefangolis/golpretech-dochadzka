import { useEffect, useState } from "react";
import { pragueDateKey } from "../utils/pragueCas";

/** Aktuálny pražský dátum; prepne sa aj cez polnoc pri otvorenej appke. */
export function usePragueToday(): string {
  const [dnes, setDnes] = useState(() => pragueDateKey(Date.now()));
  useEffect(() => {
    const t = setInterval(() => setDnes(pragueDateKey(Date.now())), 60_000);
    return () => clearInterval(t);
  }, []);
  return dnes;
}
