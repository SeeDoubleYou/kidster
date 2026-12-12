# Kidster Flying Mic

Muziekquizkaarten voor kinderen (3 tot 10 jaar), te spelen met Hitster Flying Mic. Nederlandstalig.

Live: https://seedoubleyou.dev/kidster/

- `kaarten.html`: printpagina met 50 kaarten (QR-code voor, jaartal/titel/artiest achter, dubbelzijdig).
- `regels.html`: spelregels, met de kinderversie van de vier kleuren.
- `kaarten.js`: de liedjes. Elke `spotify`-id is gecontroleerd op open.spotify.com.
- `speel.html`: spelen zonder kaartjes. Speelt 30-seconden fragmenten via de iTunes-lookup (veld `itunes` in kaarten.js), zonder titel in beeld.
- `vendor/qrcode.min.js`: qrcode-generator (MIT).

## Lokaal draaien

Geen build nodig. Start een simpele server in deze map en open `kaarten.html`:

```
npx serve .
```

Elke push naar `main` wordt automatisch gepubliceerd via GitHub Pages.
