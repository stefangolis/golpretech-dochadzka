/**
 * Koreňový stack: Login, Hub a po jednej route na modul (napr. Home, Vozidla, Dochadzka, Crm).
 * Názvy route modulov drží popis modulu, preto sú tu len ako všeobecný index.
 */
export type RootStackParamList = {
  Login: undefined;
  Hub: undefined;
} & {
  [route: string]: object | undefined;
};
