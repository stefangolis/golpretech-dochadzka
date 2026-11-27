# Pravidlá pre AI agenta – golpretech-dochadzka

## Expo HAS CHANGED

Read the exact versioned docs at https://docs.expo.dev/versions/v57.0.0/ before writing any code.

## Jazyk

- So mnou komunikuj po slovensky.
- Texty v appke patria len do `src/i18n/cs.ts` – česky, tykání. Žiadne natvrdo písané texty v komponentoch.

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

- Výpočty ako čisté funkcie v `src/utils` s testami.
- Prístup k dátam len cez vrstvu `src/api` – žiadne volania Graph priamo z obrazoviek.

## Postup pri väčšej úlohe

- Najprv krok 0: prieskum a plán. Potom stop a čakaj na moje potvrdenie.
