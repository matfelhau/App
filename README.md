# Alt mulig

Windows-app som måler spilletid og tidsbruk på PC-en. Alt som måles, blir på PC-en.

- [Last ned nyeste versjon](https://github.com/matfelhau/App/releases/latest/download/Alt-mulig-installer.exe)
- `side/`: det du ser i appen. `program/`: Windows-programmet rundt.
- `oppdatering.json`: signert oppdatering som installerte apper henter herfra. Appen avviser alt som ikke har riktig signatur.

Ny utgave: endre koden, kjør `python3 side/build.py` og så `node program/pakk.js <versjon> "<nyhet>" ...` med `ALTMULIG_NOKKEL` satt til mappen med den private nøkkelen. Installasjonsfilen bygges av GitHub når en ny tagg (`v…`) legges ut. Skriften Inter er lisensiert under SIL Open Font License.
