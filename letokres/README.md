# Letokres

Demonstrační web zakázkového truhlářství z Vysočiny pro portfolio MoraWeb. Fiktivní dílnu představuje šest ukázkových návrhů. Poptávkový formulář zadané hodnoty zpracovává pouze v otevřené stránce.

## Místní spuštění

Vyžaduje Node.js 20 nebo novější. Projekt nemá balíčkové závislosti.

```sh
npm start
```

Otevřete [http://127.0.0.1:4175/](http://127.0.0.1:4175/). Pokud je port obsazený, lze použít například `PORT=4180 npm start`.

```sh
npm run build    # vytvoří produkční soubory v dist/
npm run preview  # spustí server s posledním buildem
```

Obsah `dist/` lze nasadit na statický hosting i do podadresáře. Výchozí režim je `noindex, follow`. Metadata pro sdílení používají lokální náhled. Absolutní adresu fotografie lze doplnit po určení veřejné URL.

## Úpravy katalogu

[Data katalogu](src/catalogue.json) obsahují kategorie, názvy, materiály, vysvětlení návrhářského rozhodnutí a alternativní popisy snímků. Identifikátor položky odpovídá názvu jejích variant WebP v `src/assets/images/`. Z `requestLabel` vzniká volba typu poptávky. Build publikuje všechny návrhy do HTML, ze kterého interakce přebírají obsah detailu a inspiraci. Po úpravě dat spusťte `npm run build`.

## Fotografie a typografie

Osm ilustračních vizualizací vzniklo pro Letokres pomocí vestavěného OpenAI ImageGen. Společným zadáním byly reálné proporce, přirozené boční světlo, kresba dřeva a tlumené povrchy. Dodaný vizuální odkaz posloužil jako inspirační podklad pro světlo a materiály. Web používá původní snímky vytvořené pro tento projekt.

| Snímek | Námět |
| --- | --- |
| Úvod | Zaoblená dubová hrana ostrůvku, zelená skříň a krémová omítka. |
| Kuchyně pod oknem | Dubová dvířka a světlá pracovní deska pod širokým oknem. |
| Zelený ostrůvek | Matný lak, dubová bočnice a volný průchod u vysokých skříní. |
| Skříň pod šikminou | Vestavba sledující sklon střechy s nízkými zásuvkami. |
| Předsíň s lavicí | Uzavřené úložné prostory, dubové sedátko a místo na boty. |
| Knihovna kolem dveří | Police po obou stranách a nad dveřmi, dole uzavřené skříňky. |
| Pracovní kout v nice | Stůl s linoleem, mělké police a volný prostor pod deskou. |
| Dílna | Dřevěné hobliny, svěrka a nedokončený roh dubové zásuvky. |

Optimalizované WebP jsou v [adresáři fotografií](src/assets/images). Lokální písma zahrnují latinku i rozšířenou latinku.

- Bricolage Grotesque. [Zdroj](https://fonts.google.com/specimen/Bricolage+Grotesque) · [SIL Open Font License 1.1](src/assets/fonts/bricolage-OFL.txt)
- Source Sans 3. [Zdroj](https://fonts.google.com/specimen/Source+Sans+3) · [SIL Open Font License 1.1](src/assets/fonts/source-sans-3-OFL.txt)
