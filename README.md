# Alt mulig

Windows-app som måler spilletid og tidsbruk på PC-en. Alt som måles, blir på PC-en.

- `side/`: det du ser i appen. `program/`: Windows-programmet rundt.
- `oppdatering.json`: signert oppdatering som installerte apper henter herfra. Appen avviser alt som ikke har riktig signatur.

Ny utgave: endre koden, kjør `python3 side/build.py` og så `node program/pakk.js <versjon> "<nyhet>" ...` med `ALTMULIG_NOKKEL` satt til mappen med den private nøkkelen. GitHub bygger og prøver installasjonsfilen på Windows ved hver endring på `main`. Skriften Geist er lisensiert under SIL Open Font License, og ikonene fra Lucide under ISC.
