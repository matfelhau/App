# Kodeguide for MAYA

MAYA måler spilltid og PC-tid i Windows. Du kan prøve grensesnittet med eksempeldata uten å starte Electron.

## Bygg og prøv siden

Kjør fra roten av prosjektet med Python 3 og Node.js. Nettlesertestene trenger Playwright med Chromium.

```sh
python side/build.py
node side/test.js
node side/lagrelite-test.js
node side/sprak-test.js
node side/deler-test.js
```

Bruk `python3` hvis Python heter det hos deg. Bygg på nytt etter endringer og grenbytte. Åpne `side/index.html` i nettleseren for å se eksempeldata og `side/deler.html` for å se felles knapper og felt. Begge filene skrives over ved neste bygg.

Bytt ut `lagrelite-test.js` med testen for emnet du jobber med. `node side/alle.js` bygger siden og kjører sidetestene. Kjør `program/e2e.js` og `program/data-test.js` hver for seg i et isolert testmiljø. Sjekk først kravene til Electron og testoppsettet i hver fil.

For Windows-utgaven bygger `program/pakk.js` siden på nytt og lager utgivelsesfilene. `program/package.json` beskriver hvordan electron-builder pakker installasjonsprogrammet med NSIS. Overlat pakking og signering til utgivelsesjobben.

## Finn fram i koden

| Oppgave | Start her |
| --- | --- |
| Følg oppstarten | `program/src/main.js` velger utgave. `side/app.js` kobler siden til Electron via `program/src/preload.js`. |
| Følg et Windows-kall | Se hvordan `side/windows.js` sender kommandoen, og finn samme kommandonavn i `program/src/core.js`. |
| Sjekk et tidsregnskap | Begynn med målingen i `side/maling.js`, gjenkjenningen av spill i `side/program.js` og øktene og summene i `side/regning.js`. |
| Endre en visning | Finn emnefilen i `FILER` i `side/build.py`. Bruk felles deler fra `side/deler.js` og `side/deler.css`. |

## Slik lagres tallene

`side/data.js` definerer `store`. I Windows-appen leser `load()` i `side/lagring.js` fra `AppData\Local\AltMulig\app\data.json` under brukerens hjemmemappe. Ved minuttlagring kan de nyeste endringene ligge i `data-kopi-naa.json`. Se `litenLes()` i `side/lagrelite.js` for hvordan MAYA sjekker om filene hører sammen.

Se `KOPIER` i `side/lagring.js` for lokale kopier og `program/src/kopi.js` for kopier på andre steder. Bruk bare oppdiktede data i tester og skjermbilder.

Oppdater `store` og kall `save()`, eller sett `dirty = true` hvis skrivingen kan vente. Behold formatet på eksisterende felt. Nye felt må kunne mangle i eldre filer. Kall en `rensk…`-funksjon fra `load()` som beholder gyldige rader selv om én rad er skadet.

## Vanlige fallgruver

- Alle sidefilene deler navn i én JavaScript-modul. Søk i hele `side/` før du velger funksjonsnavn og CSS-klasser. `node side/navn-test.js` finner like navn, og `program/pakk.js` stopper på dem. `node side/navn-test.js <gren> <gren>` sier fra om navn og klasser som vil kollidere når grenene flettes. Legg nye JavaScript-filer inn før `start` i `FILER`.
- Bruk datohjelperne i `side/start.js` og `side/dager.js`. Lokale døgn kan ha 23 eller 25 timer. Test midnatt, begge klokkeomstillingene og nyttår.
- Behold lagrede typer som `Spill` på norsk. Oversett til engelsk ved visning.
- Unngå å gå gjennom hele historikken ved hver opptegning. Vent med å tegne og hente innhold mens et spill er i forgrunnen.

Se [samarbeidsreglene i #1](https://github.com/matfelhau/App/issues/1) og [utviklingsreglene i #56](https://github.com/matfelhau/App/issues/56) før du sender inn endringer.
