# TekstZoeker

Een lokale zoekapp voor teksten die bruikbaar zijn in de klas (18+). Ze doorzoekt geselecteerde Belgische en Nederlandse kwaliteitsmedia, wetenschap en geschiedenis. Standaard worden teksten van minstens 900 woorden gezocht; kies 600, 1.500 of 2.500 woorden voor een ander lesdoel. Elk resultaat linkt door naar de oorspronkelijke publicatie.

## Starten

```sh
npm start
```

Open daarna `http://localhost:3000`.

## Gebruik vanuit Claude CLI, Codex of agy

Dezelfde zoekfunctie werkt zonder browser en geeft JSON op stdout:

```sh
npm run search -- "klimaatbeleid" --json > resultaten.json
```

Een AI-CLI kan `resultaten.json` lezen, een artikel-URL kiezen en die URL doorgeven
aan BookWidgets:

```sh
npm run to-bookwidgets -- \
  --url 'https://voorbeeld.be/artikel' \
  --source 'Bron, titel, datum, URL' \
  --output toets.json
```

Dit maakt alleen een lokaal toetsconcept. Controleer de tekst en vragen eerst.
Gebruik daarna afzonderlijk `bookwidgets build toets.json --dry-run`, en pas na
controle `bookwidgets build toets.json --share` wanneer je bewust wilt publiceren.
De bronextractie is letterlijk en kan auteursrechtelijk beschermd materiaal
bevatten; de tool omzeilt geen betaalmuren.

## Werking en grenzen

De server vraagt per gekozen bron een Google News RSS-zoekopdracht op en bewaart niets. Waar de bron toegankelijk is, wordt de tekstlengte geschat en toegepast als filter; bij betaalmuren of technische blokkades staat de lengte als niet verifieerbaar aangeduid. De app omzeilt geen betaalmuren en toont geen integraal auteursrechtelijk beschermd artikel. Beschikbaarheid en volledigheid van resultaten hangen af van Google News en van de bron.

## Bronnen

België: VRT NWS, De Standaard, De Morgen, Knack, Humo, Apache, MO*, De Tijd en Eos Wetenschap.

Nederland: NRC, de Volkskrant, Trouw, FD, Follow the Money, Nieuwsuur, De Correspondent, De Groene Amsterdammer, Vrij Nederland, Historisch Nieuwsblad, Wetenschap in Beeld, Quest en NEMO Kennislink.
