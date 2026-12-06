# PROTITAH

Čtvrtý projekt portfolia MoraWeb. Jednostránkový demonstrační web fiktivního plzeňského fitness centra obsahuje tři ukázkové plány, rozvrh, fotografie prostor a průchod výběrem členství. Výběr se zpracovává pouze v otevřené stránce.

## Místní spuštění

Vyžaduje Node.js 20 nebo novější. Instalace balíčků není potřeba.

```sh
npm start
```

Otevři [http://127.0.0.1:4176/](http://127.0.0.1:4176/). Jiný port nastav například příkazem `PORT=4180 npm start`.

```sh
npm run build    # vytvoří statický výstup v dist/
npm run preview  # spustí místní server s posledním buildem
```

Obsah `dist/` funguje na statickém hostingu i v podadresáři. Výchozí režim je `noindex, follow`. Metadata pro sdílení odkazují na lokální obrázek. Absolutní adresu obrázku a případnou kanonickou URL doplň po určení veřejné adresy.

## Úpravy obsahu

- [Data členství](src/membership.json) obsahují období, názvy plánů, ceny v Kč a jejich obsah. Build z nich vytvoří viditelný ceník i nabídku formuláře. Formulář přebírá cenu z vygenerovaného ceníku.
- [Rozvrh a hodiny](src/schedule.json) obsahují otevírací dobu, názvy a délky lekcí, popisy a časy jednotlivých dnů. Build ověřuje, že každá lekce začíná i končí v otevírací době.
- Po úpravě dat spusť `npm run build`. V produkčním HTML zůstávají obě ceny všech tří plánů a celý rozvrh dostupné i bez JavaScriptu.

## Fotografie a typografie

Osm ilustračních snímků vzniklo pro PROTITAH pomocí vestavěného OpenAI ImageGen. Společným zadáním byly realistické prostředí městského fitness centra, beton, gumová podlaha, přirozené denní světlo a modré detaily.

| Snímek | Námět |
| --- | --- |
| Úvod | Příprava dospělé návštěvnice na sérii u stojanu a lavice. |
| Silová zóna | Stojany, lavice, jednoručky a volný průchod. |
| Kondiční zóna | Veslařský trenažér, airbike a volná plocha. |
| Sál | Dospělí účastníci a lektor při vedené lekci. |
| Detail | Nakládací osa a matné kotouče v bočním světle. |
| Jednoručky | Dospělý návštěvník na lavici mezi sériemi. |
| Vstup | Skříňky, lavice a geometrické orientační značení. |
| Volná plocha | Podložky a pomůcky připravené před lekcí. |

Varianty WebP jsou v [adresáři fotografií](src/assets/images). Lokální WOFF2 zahrnují latinku i rozšířenou latinku.

- Barlow. [Zdroj](https://fonts.google.com/specimen/Barlow) · [SIL Open Font License 1.1](src/assets/fonts/barlow-OFL.txt)
- Barlow Condensed. [Zdroj](https://fonts.google.com/specimen/Barlow+Condensed) · [SIL Open Font License 1.1](src/assets/fonts/barlowcondensed-OFL.txt)
