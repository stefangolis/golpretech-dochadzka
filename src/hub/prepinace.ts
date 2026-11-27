/** Prepínač buildu: vypne ho len hodnota "0"; chýbajúca alebo iná hodnota = zapnutý. */
export function jeZapnuty(raw: string | undefined): boolean {
  return raw?.trim() !== "0";
}

/** EXPO_PUBLIC_* Metro vkladá pri builde, preto musia byť zapísané staticky. */
export const PREPINACE_MODULOV: Readonly<Record<string, boolean>> = {
  odvod: jeZapnuty(process.env.EXPO_PUBLIC_MODUL_ODVOD),
  vozidla: jeZapnuty(process.env.EXPO_PUBLIC_MODUL_VOZIDLA),
  dochadzka: jeZapnuty(process.env.EXPO_PUBLIC_MODUL_DOCHADZKA),
  crm: jeZapnuty(process.env.EXPO_PUBLIC_MODUL_CRM),
};

export function zapnuteModuly<T extends { id: string }>(
  moduly: readonly T[],
  prepinace: Readonly<Record<string, boolean>>,
): T[] {
  return moduly.filter((m) => prepinace[m.id] !== false);
}
