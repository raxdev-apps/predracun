# Predračun v minuti (RAXDEV) 2.5.0

1. Vsebino te mape naloži v repozitorij, `raxdev-apps/predracun` (naslov bo raxdev-apps.github.io/predracun/).
2. Settings > Pages > Deploy from a branch > main / root.
3. Odpri objavljeni naslov na telefonu in izberi »Dodaj na začetni zaslon«.

Ob vsaki spremembi datotek povečaj številko različice v prvi vrstici `sw.js`, sicer telefoni ostanejo na stari različici.

- `data.js`: poklici, postavke, vzorčne cene, dela in normativi
- `data2.js`: dodatnih devet poklicev in skupine poklicev
- `govor.js`: iz narekovanega ali napisanega besedila sestavi dela, mere, dodatke, cene in stranko (v napravi, brez API)
- `jedro.js`: izračuni, DDV, zaokroževanje
- `meri.js`: merjenje na sliki
- `dokument.js`: predloge predračuna (predogled, tisk in PDF iz iste postavitve)
- `racun.js`: Google račun prek skupne knjižnice `/assets/rx-cloud/rx-cloud.js`, app = `predracun`
- `app.js`, `style.css`: vmesnik

Podatki so v napravi (IndexedDB), po prijavi z Google pa tudi v tabeli `app_saves` (brez fotografij).
Knjižnica: jsPDF 2.5.2 (MIT). Pisavi: Figtree in Open Sans (OFL).

© 2026 RAXDEV. Vse pravice pridržane. Koda je vidna zaradi gostovanja in ni odprta koda, glej `LICENSE`.
