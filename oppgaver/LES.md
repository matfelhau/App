# Oppgaver til Codex i skyen

Dette er en kopi av sakene, for økter som ikke når GitHub. Når du når GitHub, gjelder sakene der foran, for de er nyere. Kopiert 28.12.2026.

Les `56.md` (hvordan man bygger i MAYA) først. Alt du trenger ligger i dette lageret, og ingenting på PC-en trengs.

## Økt A: rett og feilsøk
1. `pr-101.md`, `pr-102.md`, `pr-104.md`: gjør ferdig på grenene som finnes. Flett nyeste `main` inn i #102 først.
2. Så feilene, i denne rekkefølgen og med én gren per linje:
   - #97, #98 og #99 (`pcdogn.js`, `pcuke.js`)
   - #100 (`skjermbilder.js`, `skjermmoment.js`)
   - #105, etter #101 (`lagring.js`)
   - #78, #79, #70, #71, #84, #85, #88, #92 med #93, #95

## Økt B: beregninger til Arcade
1. #61, del 1: ruten, avstanden og lagringen. Byene ligger i `skisser/verden/route.txt`.
2. #60: beregningen til Territory War. Reglene ligger i `skisser/krig/sim.js`, men rett de to fellene som står i `60.md`.

Lag nye filer: `side/verden*.js` og `side/krig*.js`, med hver sin test. Ingenting på skjermen, og ikke `challenges.js`. Trenger du en linje i `norge.js`, `globus.js`, `lagring.js` eller `side/build.py`, så skriv den i pull requesten i stedet for å endre filen. Da kan A og B jobbe samtidig.

## Rammer
- Start nye grener fra nyeste `main`, med navnet `codex/<nummer>-<navn>`. Kan du bare starte fra grenen denne filen ligger i, så si det i pull requesten.
- Aldri `main`, `oppdatering.json`, `bundle.json` eller `.github/workflows/`, og ingen egen fletting. Mappene `oppgaver/` og `skisser/` skal ikke inn i `main`.
- Høyst åtte åpne pull requests som ikke er godkjent, for begge øktene til sammen.
- Lageret er offentlig: bare oppdiktede data.
- Får du ikke pushet eller lest GitHub, så lever det som er ferdig med forklaring og testresultat i økten.
- Skriv hva du prøvde, hva du ikke prøvde, og hva som gjenstår.
