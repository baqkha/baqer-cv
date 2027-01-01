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

Varje push till `main` publicerar webbplatsen på https://baqer-cv.pages.dev/ via GitHub Actions. Arbetsflödet fungerar även när arkivet är privat. Under **Actions → Publish Cloudflare Pages** kan du följa publiceringen eller starta om den manuellt på `main`.

Arbetsflödet i `.github/workflows/cloudflare-pages.yml` skickar endast `index.html`, `404.html`, `sitemap.xml`, `assets/`, `projekt/` och `rapporter/`. Kontouppgifterna sparas i GitHub Actions som `CLOUDFLARE_ACCOUNT_ID` och `CLOUDFLARE_API_TOKEN`. Vid byte av token behövs behörigheten Cloudflare Pages – Edit för rätt konto.

GitHub Pages kan publicera samma webbplats från roten på `main` när funktionen är aktiverad. Cloudflare fortsätter att fungera när GitHub Pages stängs av.

Håll personliga CV-filer utanför webbplatsen. Webbprojekten har egna sidor i `projekt/` med lokala skärmbilder i `assets/images/webb/`. Kör `node tests/websites.cjs` för att testa dem med de externa domänerna blockerade.

## Projektsidor

Varje fil i `projekt/` är en egen fallstudie. Bilderna finns i `assets/images/projects/`. Använd endast granskade rapportkopior i `rapporter/`. Vid ändringar av en rapport behöver motsvarande sidbilder i `rapporter/sidor/` och sidantalet i HTML också uppdateras.

På mobilen och när portfolion öppnas direkt från disken visas en sida i taget. På en webbserver kan större skärmar med inbyggt PDF-stöd också visa dokumentet direkt. Länken till hela PDF-filen finns alltid kvar.

Kör `node tests/projects.cjs` med samma inställningar som för portfoliotestet. Ange `PORTFOLIO_URL` med en lokal webbadress för att även testa den inbyggda PDF-visaren.

## Rekryterarens väg genom portfolion

`node tests/recruiter.cjs` testar att kontaktknapparna syns, att projekten går att nå från kompetenser och att besökaren hittar tillbaka till rätt projektkort. Ange `PORTFOLIO_URL` för att testa den publicerade versionen. Adresskopieringen testas med ett simulerat urklipp.

`assets/css/portfolio.css` innehåller gemensamma stilar för navigering, projektlänkar och läsverktyg. Vid byte av webbadress behöver även kanoniska länkar, delningsmetadata och `sitemap.xml` uppdateras.
