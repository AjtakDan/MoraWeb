# Lume Basso

Demonstrační web fiktivní italské restaurace v Brně pro portfolio MoraWeb. Rezervační ukázka pracuje pouze se zvoleným datem, časem a počtem hostů v otevřeném dialogu.

## Místní spuštění

Vyžaduje Node.js 20 nebo novější. Projekt má pouze statické soubory a nepotřebuje instalovat balíčky.

```sh
npm start
```

Otevřete [http://127.0.0.1:4174/](http://127.0.0.1:4174/). Pokud je port obsazený, lze použít například `PORT=4180 npm start`.

```sh
npm run build    # vytvoří produkční soubory v dist/
npm run preview  # spustí server s posledním buildem
npm test         # otestuje pravidla ukázkových časů a kalendář
```

Obsah `dist/` je určený pro statický hosting a funguje i v podadresáři. Výchozí režim je `noindex, follow`. Sdílecí metadata odkazují na lokální WebP. Absolutní adresu sdílecí fotografie a případnou kanonickou URL lze doplnit po určení veřejné adresy.

## Úpravy obsahu

- [Jídelní lístek](src/menu.json) obsahuje názvy kategorií a položek, popisy a ceny v Kč. Speciality odkazují na identifikátory jídel z [dat fotografií](src/photographs.json).
- [Otevírací doba](src/hours.json) používá čísla dnů od neděle (0) do soboty (6). Časy zapisujte jako `HH:mm`. Obě hodnoty `null` označují zavřený den. Z týchž údajů vznikne viditelný přehled a počítají se časy ukázky podle kalendáře v pásmu `Europe/Prague`.
- Po změně dat spusťte `npm run build`. Jídelní lístek a otevírací doba jsou součástí produkčního HTML a zobrazí se i bez JavaScriptu.

## Fotografie a typografie

Sedm ilustračních snímků vzniklo pro tento web pomocí vestavěného OpenAI ImageGen. Společným zadáním byly tmavě modrá keramika, ořechové dřevo, měkké boční světlo a věrohodné proporce jídel a náčiní.

| Snímek | Námět |
| --- | --- |
| Úvod | Ořechový stůl shora s tajarin, focacciou, vodou a místem pro sazbu vlevo. |
| Tajarin | Hnízdo tenkých vaječných těstovin a šalvěj na modrém talíři. |
| Telecí líčka | Dušené maso, polenta, tmavá omáčka a gremolata. |
| Panna cotta | Vanilkový dezert, pečená hruška a lískooříšková drobenka. |
| Interiér | Úzký modrý sál, ořechové stoly a otevřená kuchyně v pozadí. |
| Příprava | Ruce krájející čerstvé těstoviny na pomoučené desce. |
| Stůl pro dva | Modrá keramika, lněné ubrousky, voda a malá stolní lampa. |

Optimalizované varianty WebP jsou v [adresáři fotografií](src/assets/images). Lokální WOFF2 zahrnují latinku i rozšířenou latinku.

- Gloock je licencovaný pod SIL Open Font License 1.1. [Zdroj](https://fonts.google.com/specimen/Gloock) · [Licenční soubor](src/assets/fonts/gloock-OFL.txt)
- Source Sans 3 je licencovaný pod SIL Open Font License 1.1. [Zdroj](https://fonts.google.com/specimen/Source+Sans+3) · [Licenční soubor](src/assets/fonts/source-sans-3-OFL.txt)
