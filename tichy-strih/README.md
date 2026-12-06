# Tichý střih

Demonstrační web fiktivního pražského kadeřnictví pro portfolio MoraWeb. Jedna česká stránka se službami, galerií a ukázkou výběru služby. Rezervace nevyžaduje osobní údaje a nic neodesílá.

## Spuštění

Vyžaduje Node.js 20 nebo novější. Projekt nemá balíčkové závislosti.

```sh
npm start
```

Otevřete [http://127.0.0.1:4173/](http://127.0.0.1:4173/). Příkaz sestaví web do adresáře `dist/` a spustí místní server. Pokud je port obsazený, použijte například `PORT=4180 npm start`.

```sh
npm run build    # vytvoří statické soubory v dist/
npm run preview  # spustí server s poslední sestavenou verzí
```

Při nasazení zkopírujte obsah `dist/` na statický hosting. Styly, skript, fotografie a písma používají relativní cesty a fungují i v podadresáři. Výchozí režim dema je `noindex, follow`. Metadata pro sdílení obsahují český titulek a popis. URL a obrázek pro sdílení lze doplnit po určení veřejné adresy.

## Úpravy nabídky

Upravte [seznam služeb](src/services.json) a spusťte `npm run build`. Pole `id` je jedinečný identifikátor služby. `name`, `description`, `duration` a `price` obsahují texty pro zákazníka. Předponu „od“ zapište přímo do pole `price`. Build vytvoří ceník i nabídku rezervace ze stejných položek. Potvrzení přebírá cenu a délku z vybrané položky.

Obsah a sekce jsou v [šabloně stránky](src/index.html), styly v [CSS](src/styles.css) a chování menu a dialogů v [JavaScriptu](src/app.js).

## Fotografie a písma

Šest ilustračních snímků vzniklo pro tento projekt pomocí vestavěného OpenAI ImageGen. Předlohou byl současný český módní editorial s teplou omítkou, měkkým denním světlem a přirozenou texturou. Snímky zobrazují fiktivní modelky a interiér. Lokální varianty WebP jsou v [adresáři s fotografiemi](src/assets/images) a jejich přístupné popisy v [datech fotografií](src/photographs.json).

| Snímek | Zadání pro ImageGen |
| --- | --- |
| Úvod | Portrét 4:5 od klíčních kostí, tmavě hnědé mikádo, pohled mimo kameru, tmavý rolák a teplá světlá omítka. |
| Mikádo | Hnědé mikádo v poloprofilu, linie k čelisti, krémová košile a neutrální omítka. |
| Prosvětlení | Detail hnědých vlasů s jemnými karamelovými prameny v odpoledním světle. |
| Vlny | Portrét s přirozeně vlnitými vlasy po ramena, viditelné vrstvení a vínový oděv. |
| Krátký střih | Boční portrét s krátkým tmavým střihem, jemnými nepravidelnými prameny a zúženou šíjí. |
| Salon | Horizontální záběr malého interiéru se dvěma křesly, zrcadly, dubem, krémovou omítkou a světlem z okna. |

Písma [Instrument Serif](https://fonts.google.com/specimen/Instrument+Serif) a [Instrument Sans](https://fonts.google.com/specimen/Instrument+Sans) jsou uložená lokálně ve formátu WOFF2 v sadách Latin a Latin Extended. Oba fonty jsou dostupné pod licencí SIL Open Font License 1.1. [Licence Instrument Serif](src/assets/fonts/instrument-serif-OFL.txt), [licence Instrument Sans](src/assets/fonts/instrument-sans-OFL.txt).
