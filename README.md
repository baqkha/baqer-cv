# Baqer Khafaja

Svensk portfolio i HTML, CSS och JavaScript. Öppna `index.html` i webbläsaren. Webbplatsen fungerar utan byggsteg.

## Ändra innehåll

- `index.html` innehåller presentation, kompetenser, projekt, erfarenhet och kontaktuppgifter.
- `assets/images/` innehåller porträttet och det geometriska mönstret.
- `assets/css/` delar upp stilarna i grundinställningar, introduktion, innehåll, animationer, skärmanpassning och utskrift.
- `assets/js/navigation.js` styr mobilmenyn. `assets/js/reveals.js` visar innehåll vid skrollning.

## Testa i Chrome

Testet kräver Node.js och Google Chrome. Ange den absoluta sökvägen till en byggd kopia av [Playwright](https://github.com/baqkha/playwright). Testet kördes med version `148ed3b`.

```sh
PLAYWRIGHT_CORE="/sökväg/till/playwright/packages/playwright-core" node tests/portfolio.cjs
```

Om `playwright-core` redan finns installerat kan du köra `node tests/portfolio.cjs`. Sätt miljövariabeln `SNAPSHOTS` till en katalog för att spara skärmbilder.

## Publicera

Lägg `index.html` och katalogerna `assets/`, `projekt/` och `rapporter/` i samma rotkatalog på GitHub Pages. Alla lokala länkar är relativa.

## Projektsidor

Varje fil i `projekt/` är en egen fallstudie. Bilderna finns i `assets/images/projects/`. Använd endast granskade rapportkopior i `rapporter/`. Vid ändringar av en rapport behöver motsvarande sidbilder i `rapporter/sidor/` och sidantalet i HTML också uppdateras.

På mobilen och när portfolion öppnas direkt från disken visas en sida i taget. På en webbserver kan större skärmar med inbyggt PDF-stöd också visa dokumentet direkt. Länken till hela PDF-filen finns alltid kvar.

Kör `node tests/projects.cjs` med samma inställningar som för portfoliotestet. Ange `PORTFOLIO_URL` med en lokal webbadress för att även testa den inbyggda PDF-visaren.

## Rekryterarens väg genom portfolion

`node tests/recruiter.cjs` testar att kontaktknapparna syns, att projekten går att nå från kompetenser och att besökaren hittar tillbaka till rätt projektkort. Ange `PORTFOLIO_URL` för att testa den publicerade versionen. Adresskopieringen testas med ett simulerat urklipp.

`assets/css/portfolio.css` innehåller gemensamma stilar för navigering, projektlänkar och läsverktyg. Vid byte av webbadress behöver även kanoniska länkar, delningsmetadata och `sitemap.xml` uppdateras.
