# Kidster

Een muziekquiz met 133 kinderliedjes, voor kinderen van 3 tot 10 jaar samen met de grote mensen. Raad het liedje en doe de opdracht van de kleur. Je hebt alleen een telefoon met Spotify nodig. Heb je Hitster Flying Mic, dan kun je ook de variant **Grab the Mic** spelen, met de vliegende microfoon.

Live: https://seedoubleyou.dev/kidster/

*English:* the site is available in Dutch and English. It opens in the browser's language (English if that is neither), and the NL/EN switch in the top right corner remembers your choice. Most songs are Dutch children's songs.

<p>
  <img src="docs/screenshots/start.png" width="220" alt="Startpagina">
  <img src="docs/screenshots/speel-kleur.png" width="220" alt="Liedje geraden, kleur gekozen">
  <img src="docs/screenshots/speel-onthul.png" width="220" alt="Antwoord onthuld">
</p>

## Spelen

De kleuren: 🩷 **roze** hoe heet het liedje, 💙 **blauw** wie zingt het, 💚 **groen** één zanger of meer, 💛 **geel** zing, neurie of dans. Elke kaart heeft een leeftijd: 🐣 vanaf 3, ⭐ vanaf 5, ⭐⭐ vanaf 8. De volledige regels staan op [regels.html](https://seedoubleyou.dev/kidster/regels.html).

Er zijn drie manieren om de liedjes te spelen:

| | |
|---|---|
| <img src="docs/screenshots/scannen.png" width="200" alt="Kaartje scannen"> | **📷 Kaartje scannen** (`scan.html`). Print de kaartjes en scan de QR-code met de site. Daarna draai je de telefoon om en gaat Spotify open, zonder dat iemand de titel ziet. De QR-codes zijn gewone Spotify-links, dus de camera-app werkt ook (dan zie je wel de titel). |
| <img src="docs/screenshots/speel-kiezen.png" width="200" alt="Spelen zonder kaartjes"> | **🎲 Spelen zonder kaartjes** (`speel.html`). De telefoon kiest steeds een ander liedje uit de gekozen leeftijden en talen (Nederlands, Engels of beide). Na het liedje kies je een kleur met 🎲 en onthul je het antwoord. De stand blijft bewaard, ook als de browser de pagina herlaadt nadat Spotify is geopend. *Start* schudt altijd opnieuw. |
| <img src="docs/screenshots/speel-draai.png" width="200" alt="Draai je telefoon om"> | **Draai je telefoon om.** Op een telefoon gaat Spotify open zodra hij met het scherm naar beneden ligt (of na 3 seconden). Op een computer gaat Spotify open in een nieuw tabblad. |

**⏱️ Hele liedje of stukje.** Op de speelpagina kies je hoe het liedje klinkt. *Hele liedje* opent Spotify (of speelt via de koppeling hieronder). *Stukje (30 sec)* speelt een fragment van 30 seconden op de pagina zelf, via de officiële ingesloten Spotify-speler, zonder account of app. Een vlak ligt over de titel; alleen de afspeelknop van Spotify blijft zichtbaar, voor browsers (Safari) die de site de speler niet zelf laten starten.

**🎧 Spotify Premium koppelen (optioneel).** Op de speelpagina kun je Spotify koppelen. Dan start de site het liedje in je Spotify-app via Spotify Connect en blijft de site zelf in beeld, zonder omdraaien. Dit werkt ook op de scanpagina. Omdat de Spotify-app in Development Mode staat, kunnen maximaal 5 mensen met Premium koppelen. Die voeg je toe in het [Spotify-dashboard](https://developer.spotify.com/dashboard) onder *User Management*. Iedereen anders gebruikt gewoon de Spotify-links.

## Kaarten printen

<img src="docs/screenshots/kaarten-printen.png" width="560" alt="Printpagina">

`kaarten.html` maakt de vellen: QR-code op de voorkant, plaatje, titel, artiest en jaartal op de achterkant. Print dubbelzijdig (omslaan langs de lange kant) op 100%. Je kunt kiezen welke kaarten je print (leeftijd en taal; dezelfde filters als bij spelen zonder kaartjes). De kaartmaat is in te stellen, zodat de kaartjes ook in de hoesjes van Hitster passen.

## Bestanden

Alle code (namen en commentaar) is in het Engels. De paginanamen (`speel.html`, `kaarten.html`, `regels.html`) zijn Nederlands gebleven, omdat het adressen zijn die al gedeeld zijn en `speel.html` de Redirect URI van de Spotify-app is.


- `index.html`, `app.js`, `style.css`: startpagina en gedeelde stijl.
- `i18n.js`: Nederlands en Engels. Opent in de taal van de browser (anders Engels); de NL/EN-knop in de menubalk bewaart de keuze in `localStorage` (`kidster-language`). HTML-teksten hebben `data-i18n`: de Nederlandse tekst staat in de pagina, de Engelse in `i18n.js`. Teksten uit JavaScript gaan via `kidsterI18n.t()`.
- `regels.html`: spelregels, met het basisspel, de speelopties en de variant Grab the Mic.
- `cards.js`: alle liedjes. Elke `spotify`-id is gecontroleerd op open.spotify.com (en speelbaar in Nederland).
- `filters.js`: filters op leeftijd en taal, gedeeld door `speel.html` en `kaarten.html` (keuze bewaard in localStorage `kidster-filters`).
- `kaarten.html`: printpagina.
- `speel.html`: spelen zonder kaartjes.
- `scan.html`: kaartje scannen. Gebruikt de ingebouwde `BarcodeDetector` als de browser die heeft, anders `vendor/jsQR.js`.
- `player.js`: het omdraai-scherm, het openen van Spotify en de kleurendobbelsteen.
- `preview.js`: de stukje-modus (Spotify iFrame API, stopt na 30 seconden).
- `spotify.js`: optionele Spotify-koppeling (OAuth met PKCE, geen server nodig). De Client ID staat bovenin. De Redirect URI in het dashboard moet `https://seedoubleyou.dev/kidster/speel.html` zijn.
- `vendor/`: [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) (MIT) en [jsQR](https://github.com/cozmo/jsQR) (Apache 2.0).
- `docs/screenshots/`: de plaatjes in deze README.

## Lokaal draaien

Geen build nodig. Start een simpele server in deze map en open `http://localhost:3000`:

```
npx serve .
```

Camera en Spotify-koppeling werken alleen via `https` of `localhost`. Elke push naar `main` wordt automatisch gepubliceerd via GitHub Pages.
