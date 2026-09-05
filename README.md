# TekstZoeker

Een lokale zoekapp voor koppen en beschikbare samenvattingen van geselecteerde Belgische en Nederlandse kwaliteitsmedia. Elk resultaat linkt door naar de oorspronkelijke publicatie.

## Starten

```sh
npm start
```

Open daarna `http://localhost:3000`.

## Werking en grenzen

De server vraagt per gekozen bron een Google News RSS-zoekopdracht op en bewaart niets. Daardoor zoekt de app niet achter betaalmuren, omzeilt ze die niet en toont ze geen integraal auteursrechtelijk beschermd artikel. Beschikbaarheid en volledigheid van resultaten hangen af van Google News en van de bron.

## Bronnen

België: VRT NWS, De Standaard, De Morgen, Knack, Apache, MO* en De Tijd.

Nederland: NRC, de Volkskrant, Trouw, FD, Follow the Money, Nieuwsuur en De Correspondent.
