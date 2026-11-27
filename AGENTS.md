# Pravidlá pre AI agenta – golpretech-dochadzka

## Expo HAS CHANGED

Read the exact versioned docs at https://docs.expo.dev/versions/v57.0.0/ before writing any code.

## Jazyk

- So mnou komunikuj po slovensky.
- Texty v appke patria len do i18n súborov – česky, tykání: texty modulu do `src/moduly/<modul>/i18n/cs.ts`, spoločné do `src/core/i18n/cs.ts`. Žiadne natvrdo písané texty v komponentoch.

## Tajomstvá

- Nikdy nevypisuj hodnoty z `.env`, tokeny ani heslá – do konzoly, logov ani do odpovede.

## Mzdy a sadzby

- Mzdy a sadzby nesmú ísť do appky ani do zoznamov, ktoré appka číta. Zoznam Zamestnanci appka nečíta.
- Výnimka: zoznam DochadzkaMzdy, len pre HR.

## Git a buildy

- Necommituj, nepushuj, nespúšťaj `eas build`.
- Na konci mi napíš príkazy pre Windows cmd (začni `cd /d "..."`).
- Appka nemá OTA aktualizácie – každá zmena v appke znamená nový build.

## Testy

- Testy píš vo vitest. Pri čomkoľvek s časom vždy `vi.useFakeTimers()` a pevný dátum.
- Po zmene spusti testy (`npm test`) a `npx tsc --noEmit` a napíš výsledok.

## Dočasné skripty

- Len na čítanie, po použití ich zmaž.
- Do výstupu dávaj počty, nie názvy firiem ani sumy.

## Architektúra

Appka je rozdelená na core, moduly a hub:

- `src/core` – spoločné veci: prihlásenie (`auth`), Graph/SharePoint klient a rozlíšenie stĺpcov (`api`), oprávnenia (`opravnenia`), zákazky/objednávky (`zakazky`), config/env, téma, navigácia, spoločné komponenty, hooky, utils a texty (`i18n`).
- `src/moduly/<modul>` – `odvod`, `vozidla`, `dochadzka`, `crm`. Každý má `screens/`, `components/`, `hooks/`, `api/`, `utils/`, `i18n/cs.ts`, `__tests__/` a `index.ts` (popis modulu: id, názov, route, navigátor, viditeľnosť podľa oprávnení, stav dlaždice).
- `src/hub` – HubScreen, register modulov (`moduly.ts`), prepínače buildu (`prepinace.ts`) a RootNavigator.

Pravidlá:

- Modul importuje len zo `src/core` a zo seba. Žiadne importy medzi modulmi. Core neimportuje moduly ani hub. Hub importuje core a len `moduly/<modul>/index.ts`. Kontroluje to test `src/core/__tests__/architektura.test.ts`.
- Kód, ktorý potrebujú aspoň dva moduly, patrí do `src/core` – nikdy nie kópia do oboch modulov.
- Nová funkcia patrí do svojho modulu. Nový modul = priečinok v `src/moduly`, `index.ts` s popisom a zápis do `src/hub/moduly.ts`.
- Texty modulu sú v `src/moduly/<modul>/i18n/cs.ts` (rozširuje `src/core/i18n/cs.ts`), spoločné texty v `src/core/i18n/cs.ts`.
- Výpočty ako čisté funkcie v `src/moduly/<modul>/utils` (spoločné v `src/core/utils`) s testami v `__tests__` toho istého modulu.
- Prístup k dátam len cez vrstvu `api` – `src/moduly/<modul>/api` alebo `src/core/api` – žiadne volania Graph priamo z obrazoviek.
- Moduly sa dajú vypnúť pre build premennými `EXPO_PUBLIC_MODUL_ODVOD`, `_VOZIDLA`, `_DOCHADZKA`, `_CRM` (predvolene zapnuté, vypína len hodnota `0`). Po ľuďoch: Odvod a Vozidlá pre všetkých prihlásených, Dochádzka a CRM podľa zoznamu DochadzkaOpravnenia.
- Kľúče cache (AsyncStorage, React Query) a názvy routes nemeň – zmena by stratila offline frontu alebo rozbila NFC deep link `golpretechdochadzka://dochadzka?tag=…`.

## Postup pri väčšej úlohe

- Najprv krok 0: prieskum a plán. Potom stop a čakaj na moje potvrdenie.
