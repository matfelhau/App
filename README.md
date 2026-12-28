# MAYA

Windows-app som måler spilletid og tidsbruk på PC-en. Alt som måles, blir på PC-en. Appen het Alt mulig før, så mappene og programfilen har fortsatt det navnet. Teksten i appen er på engelsk; typer som «Spill» er lagret på norsk i dataene og oversettes når de vises.

- `side/`: det du ser i appen, delt i en fil per emne. `side/build.py` setter dem sammen. `program/`: Windows-programmet rundt.
- `oppdatering.json`: signert oppdatering som installerte apper henter herfra. Appen avviser alt som ikke har riktig signatur.

Ny utgave: endre koden, kjør `python3 side/build.py` og så `node program/pakk.js <versjon>` (hva som er nytt og rettet skrives først øverst i `side/nyheter/logg.json`, på enkelt engelsk, ellers stopper pakkingen) med `ALTMULIG_NOKKEL` satt til mappen med den private nøkkelen. GitHub bygger og prøver installasjonsfilen på Windows ved hver endring på `main`. Skriften Geist er lisensiert under SIL Open Font License, og ikonene fra Lucide under ISC.

Kjør alle sidetestene med `node side/alle.js`, eller velg med `--changed`, `--jobs 2` og søkeord som `musikk okt`.
