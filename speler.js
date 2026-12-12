// Kidster-speler: laat een liedje in Spotify spelen zonder dat de kinderen de titel zien.
// Na een tik: "Draai je telefoon om". Ligt de telefoon met het scherm naar beneden, of zijn
// 3 seconden voorbij (als de telefoon niet kan voelen dat hij is omgedraaid), dan gaat Spotify open.
// Dit moet binnen ongeveer 5 seconden na de tik gebeuren, anders staat de telefoon het openen niet toe.
(function () {
  const AFTEL = 3;          // seconden aftellen als omdraaien niet te meten is
  const MAX_WACHT = 4500;   // ms: daarna toch openen (binnen de 5 seconden van de tik)

  // Telefoon of tablet? Alleen die kun je omdraaien; op een computer openen we Spotify in een nieuw tabblad.
  const MOBIEL = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); // iPad doet zich voor als Mac

  function spotifyLink(id) {
    const web = `https://open.spotify.com/track/${id}`;
    if (/Android/i.test(navigator.userAgent)) {
      // Opent direct de Spotify-app; zonder app valt hij terug op de website.
      return `intent://track/${id}#Intent;scheme=spotify;package=com.spotify.music;S.browser_fallback_url=${encodeURIComponent(web)};end`;
    }
    return web;
  }

  function maakScherm() {
    let s = document.getElementById('draai-scherm');
    if (s) return s;
    s = document.createElement('div');
    s.id = 'draai-scherm';
    s.innerHTML = `
      <div class="draai-binnen">
        <div class="draai-telefoon" aria-hidden="true">📱</div>
        <p class="draai-tekst">Draai je telefoon om!</p>
        <p class="draai-sub">Leg hem met het scherm naar beneden.</p>
        <div class="draai-tel" aria-live="polite"></div>
        <button class="draai-open knop knop-groen" type="button" hidden>🎵 Open Spotify</button>
        <button class="draai-stop" type="button">Annuleren</button>
      </div>`;
    document.body.append(s);
    return s;
  }

  // Vraag (op iPhone) toestemming voor de bewegingssensor. Moet in een tik gebeuren.
  async function vraagSensor() {
    const D = window.DeviceOrientationEvent;
    if (!D) return false;
    if (typeof D.requestPermission === 'function') {
      try { return (await D.requestPermission()) === 'granted'; } catch (_) { return false; }
    }
    return true;
  }

  // kaart: een item uit KAARTEN.
  // opties.gestart: wordt aangeroepen vlak voordat Spotify opengaat (om de stand te bewaren:
  //   de browser kan de pagina vergeten terwijl Spotify speelt).
  // opties.terug: wordt aangeroepen als je terugkomt uit Spotify.
  window.kidsterSpeel = function (kaart, opties = {}) {
    const SP = window.kidsterSpotify;
    const gekoppeld = SP && SP.gekoppeld();
    if (gekoppeld) {
      // Met Spotify-koppeling: speel meteen af via Spotify Connect. De site blijft zichtbaar en
      // toont de titel niet, dus omdraaien is niet nodig.
      if (opties.gestart) opties.gestart();
      if (opties.terug) opties.terug();
      SP.speel(kaart.spotify).then((ok) => {
        if (ok) return;
        const scherm = maakScherm();
        scherm.querySelector('.draai-tekst').textContent = 'Spotify speelt niet';
        scherm.querySelector('.draai-sub').textContent = MOBIEL
          ? 'Open de Spotify-app één keer en probeer opnieuw, of tik hieronder (dan zie je wel de titel).'
          : 'Open Spotify op deze computer en probeer opnieuw, of open het liedje in een nieuw tabblad.';
        scherm.querySelector('.draai-tel').textContent = '';
        const knop = scherm.querySelector('.draai-open');
        knop.hidden = false;
        knop.onclick = () => {
          scherm.classList.remove('aan');
          if (MOBIEL) location.href = spotifyLink(kaart.spotify);
          else window.open(`https://open.spotify.com/track/${kaart.spotify}?go=1`, '_blank');
        };
        scherm.querySelector('.draai-stop').onclick = () => scherm.classList.remove('aan');
        scherm.classList.add('aan');
      });
      return;
    }
    if (!MOBIEL) {
      // Computer: meteen in een nieuw tabblad openen, binnen de klik, anders blokkeert de browser het.
      // ?go=1 vraagt Spotify om meteen af te spelen (werkt niet altijd, dan even op play drukken).
      if (opties.gestart) opties.gestart();
      const tab = window.open(`https://open.spotify.com/track/${kaart.spotify}?go=1`, '_blank');
      if (!tab) location.href = `https://open.spotify.com/track/${kaart.spotify}`;
      if (opties.terug) opties.terug();
      return;
    }
    const scherm = maakScherm();
    const tel = scherm.querySelector('.draai-tel');
    const sub = scherm.querySelector('.draai-sub');
    const openKnop = scherm.querySelector('.draai-open');
    scherm.querySelector('.draai-tekst').textContent = 'Draai je telefoon om!';
    openKnop.hidden = true;
    let klaar = false, timers = [], gemeten = false;

    function opruimen() {
      timers.forEach(clearTimeout); timers = [];
      window.removeEventListener('deviceorientation', opOrientatie);
    }
    function open() {
      if (klaar) return; klaar = true; opruimen();
      tel.textContent = '🎵';
      if (gekoppeld) {
        // Met Spotify-koppeling: de site blijft in beeld en Spotify speelt op de achtergrond.
        if (opties.gestart) opties.gestart();
        SP.speel(kaart.spotify).then((ok) => {
          if (ok) { scherm.classList.remove('aan'); if (opties.terug) opties.terug(); return; }
          // Lukt niet (meestal staat de Spotify-app nog niet open): laat de link openen met een tik.
          scherm.querySelector('.draai-tekst').textContent = 'Spotify speelt niet';
          sub.textContent = 'Open eerst de Spotify-app één keer, of tik hieronder.';
          tel.textContent = '';
          openKnop.hidden = false;
          openKnop.onclick = () => { openKnop.hidden = true; klaar = false; gaNaarSpotify(); };
        });
        return;
      }
      gaNaarSpotify();
    }
    function gaNaarSpotify() {
      klaar = true;
      tel.textContent = '🎵';
      const terug = () => {
        if (document.visibilityState !== 'visible') return;
        document.removeEventListener('visibilitychange', terug);
        scherm.classList.remove('aan');
        if (opties.terug) opties.terug();
      };
      document.addEventListener('visibilitychange', terug);
      if (opties.gestart) opties.gestart();
      location.href = spotifyLink(kaart.spotify);
      // Ging Spotify niet open (pagina bleef zichtbaar)? Dan na even toch terug naar het spel.
      setTimeout(() => { if (document.visibilityState === 'visible' && scherm.classList.contains('aan')) {
        sub.textContent = 'Ging Spotify niet open? Tik hieronder op Annuleren en probeer opnieuw.';
      } }, 4000);
    }
    function opOrientatie(e) {
      if (e.beta == null) return;
      gemeten = true;
      if (Math.abs(e.beta) > 150) open(); // scherm naar beneden
    }
    function aftellen(n) {
      if (klaar) return;
      tel.textContent = n;
      if (n <= 0) { open(); return; }
      timers.push(setTimeout(() => aftellen(n - 1), 1000));
    }

    scherm.querySelector('.draai-stop').onclick = () => { klaar = true; opruimen(); scherm.classList.remove('aan'); if (opties.annuleer) opties.annuleer(); };
    sub.textContent = 'Leg hem met het scherm naar beneden.';
    tel.textContent = '';
    scherm.classList.add('aan');

    vraagSensor().then((mag) => {
      if (klaar) return;
      if (mag) window.addEventListener('deviceorientation', opOrientatie);
      // Geeft de sensor na een halve seconde niets door? Dan gewoon aftellen.
      timers.push(setTimeout(() => {
        if (!gemeten) { sub.textContent = 'Spotify gaat zo open…'; aftellen(AFTEL); }
        else aftellen(Math.floor((MAX_WACHT - 500) / 1000)); // gaat eerder open zodra hij omgedraaid is
      }, 500));
    });
  };

  // Dobbelsteen voor de kleur (als je zonder vliegende microfoon speelt).
  const KLEUREN = [
    ['roze', '🩷 Roze', 'Hoe heet het liedje?'],
    ['blauw', '💙 Blauw', 'Wie zingt het?'],
    ['groen', '💚 Groen', 'Eén zanger of meer?'],
    ['geel', '💛 Geel', 'Zing, neurie of dans!'],
  ];
  window.kidsterKleurKnop = function (knop, uitkomst) {
    knop.addEventListener('click', () => {
      const worp = 1 + Math.floor(Math.random() * 6);
      const [cls, naam, opdracht] = worp <= 4 ? KLEUREN[worp - 1] : ['zelf', '🌈 Kies zelf', 'Kies zelf een kleur!'];
      uitkomst.className = 'kleur-uitkomst ' + cls;
      uitkomst.innerHTML = '';
      const b = document.createElement('b'); b.textContent = naam;
      uitkomst.append(b, document.createTextNode(opdracht));
      uitkomst.hidden = false;
    });
  };
  window.kidsterKleurWis = function (uitkomst) { uitkomst.hidden = true; };
})();
