// Kidster in twee talen: Nederlands en Engels.
// - De pagina opent in de taal van de browser als dat Nederlands of Engels is (anders Engels).
// - Kiest iemand zelf een taal met de taalknop, dan bewaren we die in localStorage.
// - Teksten in de HTML staan in het Nederlands, met data-i18n="sleutel". De Engelse tekst staat
//   hieronder in TEKST.en. De Nederlandse tekst wordt bij het laden uit de pagina zelf gelezen.
// - Teksten die JavaScript maakt gaan via kidsterTaal.t('sleutel', { variabelen }).
// - Bij wisselen stuurt dit bestand het event 'kidster-taal' naar window, zodat pagina's
//   hun eigen teksten opnieuw kunnen tekenen.
(function () {
  const TALEN = ['nl', 'en'];
  const OPSLAG = 'kidster-taal';

  // Teksten die JavaScript gebruikt (in beide talen).
  const JS = {
    nl: {
      'kleur.roze': '🩷 Roze', 'kleur.roze.vraag': 'Hoe heet het liedje?',
      'kleur.blauw': '💙 Blauw', 'kleur.blauw.vraag': 'Wie zingt het?',
      'kleur.groen': '💚 Groen', 'kleur.groen.vraag': 'Eén zanger of meer?',
      'kleur.geel': '💛 Geel', 'kleur.geel.vraag': 'Zing, neurie of dans!',
      'kleur.zelf': '🌈 Kies zelf', 'kleur.zelf.vraag': 'Kies zelf een kleur!',
      'app.foutLink': 'Dat is geen geldige Spotify-link.',
      'draai.tekst': 'Draai je telefoon om!',
      'draai.sub': 'Leg hem met het scherm naar beneden.',
      'draai.open': '🎵 Open Spotify',
      'draai.stop': 'Annuleren',
      'draai.zo': 'Spotify gaat zo open…',
      'draai.nietOpen': 'Ging Spotify niet open? Tik hieronder op Annuleren en probeer opnieuw.',
      'draai.speeltNiet': 'Spotify speelt niet',
      'draai.speeltNietMobiel': 'Open de Spotify-app één keer en probeer opnieuw, of tik hieronder (dan zie je wel de titel).',
      'draai.speeltNietComputer': 'Open Spotify op deze computer en probeer opnieuw, of open het liedje in een nieuw tabblad.',
      'speel.teller': 'Liedje {nu} van {totaal}',
      'speel.aantal': '{n} liedjes doen mee',
      'speel.geenGroep': 'Kies minstens één groep',
      'speel.uitlegGekoppeld': 'Druk op de knop. Het liedje speelt via Spotify, de titel blijft geheim.',
      'speel.uitlegOmdraaien': 'Druk op de knop en draai je telefoon om. Dan gaat Spotify open, zonder dat iemand de titel ziet.',
      'speel.gekoppeld': '✅ Spotify is gekoppeld: liedjes spelen af terwijl deze pagina in beeld blijft.',
      'speel.koppelUitleg': 'Heb je Spotify Premium? Koppel het, dan blijft deze pagina in beeld terwijl het liedje speelt.',
      'speel.ontkoppel': 'Ontkoppelen',
      'speel.koppel': '🎧 Spotify koppelen',
      'scan.geenCamera': 'De camera mag niet open. Geef deze site toestemming voor de camera en probeer opnieuw.',
      'scan.kanNiet': 'Deze browser kan de camera niet gebruiken.',
      'scan.gekoppeld': '✅ Spotify is gekoppeld: het liedje speelt meteen na het scannen.',
      'scan.koppelUitleg': 'Heb je Spotify Premium? <a href="speel.html">Koppel Spotify</a> op de speelpagina, dan speelt het liedje meteen na het scannen.',
      'kaart.merk2': 'MUZIEKQUIZ',
    },
    en: {
      'kleur.roze': '🩷 Pink', 'kleur.roze.vraag': 'What is the song called?',
      'kleur.blauw': '💙 Blue', 'kleur.blauw.vraag': 'Who sings it?',
      'kleur.groen': '💚 Green', 'kleur.groen.vraag': 'One singer or more?',
      'kleur.geel': '💛 Yellow', 'kleur.geel.vraag': 'Sing, hum or dance!',
      'kleur.zelf': '🌈 Your choice', 'kleur.zelf.vraag': 'Pick a colour yourself!',
      'app.foutLink': 'That is not a valid Spotify link.',
      'draai.tekst': 'Turn your phone over!',
      'draai.sub': 'Put it down with the screen facing down.',
      'draai.open': '🎵 Open Spotify',
      'draai.stop': 'Cancel',
      'draai.zo': 'Spotify will open in a moment…',
      'draai.nietOpen': 'Didn’t Spotify open? Tap Cancel below and try again.',
      'draai.speeltNiet': 'Spotify isn’t playing',
      'draai.speeltNietMobiel': 'Open the Spotify app once and try again, or tap below (you will see the title, though).',
      'draai.speeltNietComputer': 'Open Spotify on this computer and try again, or open the song in a new tab.',
      'speel.teller': 'Song {nu} of {totaal}',
      'speel.aantal': '{n} songs in the game',
      'speel.geenGroep': 'Pick at least one group',
      'speel.uitlegGekoppeld': 'Press the button. The song plays through Spotify and the title stays secret.',
      'speel.uitlegOmdraaien': 'Press the button and turn your phone over. Spotify opens without anyone seeing the title.',
      'speel.gekoppeld': '✅ Spotify is linked: songs play while this page stays on screen.',
      'speel.koppelUitleg': 'Got Spotify Premium? Link it and this page stays on screen while the song plays.',
      'speel.ontkoppel': 'Unlink',
      'speel.koppel': '🎧 Link Spotify',
      'scan.geenCamera': 'The camera could not be opened. Allow this site to use the camera and try again.',
      'scan.kanNiet': 'This browser can’t use the camera.',
      'scan.gekoppeld': '✅ Spotify is linked: the song plays right after scanning.',
      'scan.koppelUitleg': 'Got Spotify Premium? <a href="speel.html">Link Spotify</a> on the play page and the song plays right after scanning.',
      'kaart.merk2': 'MUSIC QUIZ',
    },
  };

  // Engelse teksten voor de HTML (data-i18n). De Nederlandse staan in de pagina zelf.
  const HTML_EN = {
    // Gedeeld
    'nav.start': '🎤 Home',
    'nav.regels': '📖 Rules',
    'nav.spelen': '🎲 Play',
    'nav.scannen': '📷 Scan',
    'nav.printen': '🖨️ Print cards',

    // Startpagina
    'start.sub': 'MUSIC QUIZ',
    'start.intro': '50 children’s songs for kids aged 3 to 10. Guess the song and do the task for the colour!',
    'start.intro2': 'Play with printed cards or without, just with your phone. Got Hitster Flying Mic? Then play <b>Grab the Mic</b> and catch the flying microphone.',
    'start.roze': '<b>🩷 Pink</b>What is the song called?',
    'start.blauw': '<b>💙 Blue</b>Who sings it?',
    'start.groen': '<b>💚 Green</b>One singer or more?',
    'start.geel': '<b>💛 Yellow</b>Sing, hum or dance!',
    'lft.3': '🐣 age 3+',
    'lft.5': '⭐ age 5+',
    'lft.8': '⭐⭐ age 8+',
    'start.spelen': '🎲 Play without cards',
    'start.scannen': '📷 Scan a card',
    'start.printen': '🖨️ Print cards',
    'start.regels': '📖 Rules',
    'start.test': 'Test a Spotify link',
    'start.testLabel': 'Spotify link',
    'start.testKnop': 'Open in Spotify',

    // Speelpagina
    'speel.titelTab': 'Kidster – play without cards',
    'speel.titel': '🎲 Play without cards',
    'speel.intro': 'The phone picks a different song each time. Choose which songs are in:',
    'speel.start': '▶ Start',
    'speel.speel': '🎵 Play song',
    'speel.geraden': 'Does everyone know it? Do the task for the colour, then reveal the answer.',
    'speel.kiesKleur': '🎲 Pick a colour',
    'speel.nogeens': '🔁 Again',
    'speel.onthul': '👀 Reveal',
    'speel.volgende': '⏭ Next song',
    'speel.andere': '🎲 Choose other songs',
    'speel.op': 'All songs played!',
    'speel.opIntro': 'Great listening. Again?',
    'speel.opnieuw': '🔀 Shuffle again',

    // Scanpagina
    'scan.titelTab': 'Kidster – scan a card',
    'scan.titel': '📷 Scan a card',
    'scan.intro': 'Take a card, hold the QR code up to the camera and listen. Don’t look at the back!',
    'scan.scan': '📷 Scan card',
    'scan.vierkant': 'Hold the QR code inside the square.',
    'scan.stop': 'Cancel',
    'scan.gevonden': 'Found it! Press the button and turn your phone over. Spotify opens without anyone seeing the title.',
    'scan.speel': '🎵 Play song',
    'scan.speelt': 'Does everyone know it? Do the task for the colour, then turn the card over.',
    'scan.volgende': '📷 Next card',

    // Printpagina
    'kaarten.titelTab': 'Kidster – print cards',
    'kaarten.titel': '🖨️ Print cards',
    'kaarten.uitleg': 'Print on A4, <b>double-sided, flip on the long edge</b>, at 100% (not “fit to page”). Use thick paper (200 gsm or more) and cut along the dotted lines.',
    'kaarten.print': '🖨️ Print',
    'kaarten.pdf': '⬇️ Download PDF',
    'kaarten.maat': 'Card size',
    'kaarten.voor': 'fronts',
    'kaarten.achter': 'backs',
    'kaarten.tip': 'Playing Grab the Mic with Hitster Flying Mic? Measure a regular Hitster card and enter that size, so the cards fit the sleeves. No double-sided printer? Print only the fronts first, put the stack back in and then print only the backs.',
    'kaarten.voorbeeld': 'This is what the sheets look like 👇',

    // Spelregels
    'regels.titelTab': 'Kidster – rules',
    'regels.inhoud': `
  <h1>📖 Rules</h1>
  <p class="sub"><b>Kidster</b>: a music quiz with 50 children’s songs, for kids aged 3 to 10 together with the grown-ups. All you need is a phone with Spotify. Got Hitster Flying Mic? Then you can also play the <b>Grab the Mic</b> variant, with the flying microphone.</p>
  <p class="sub">Most songs are Dutch children’s songs, mixed with well-known songs from Disney films, KPop Demon Hunters and the charts.</p>

  <h2>What do you need?</h2>
  <ul>
    <li>A phone with Spotify (free or Premium).</li>
    <li>The songs: the printed Kidster cards, or let the phone pick them for you (see below).</li>
    <li>A die, or the <b>🎲 Pick a colour</b> button on the site.</li>
  </ul>

  <h2>Three ways to play the songs</h2>
  <ul>
    <li><b>📷 Scan a card.</b> Print the cards and scan the QR code on <a href="scan.html">the scan page</a>. Then turn your phone over: Spotify opens without anyone seeing the title. Your phone’s regular camera works too, but then you will see the title in Spotify.</li>
    <li><b>🎲 Play without cards.</b> On <a href="speel.html">the play page</a> the phone picks a different song each time. Choose which ages are playing. After the song, tap <i>Reveal</i> to see the back of the card.</li>
    <li><b>🎧 With Spotify Premium.</b> Link Spotify on the play page. The song then plays in the Spotify app while the site stays on screen, and you don’t have to turn the phone over. This only works for people the maker of this site has added in Spotify (5 people at most).</li>
  </ul>

  <h2>How to play</h2>
  <ol>
    <li>Make two teams. Put grown-ups and kids together in each team. Choose a DJ (a grown-up) who handles the phone.</li>
    <li>The teams take turns. The DJ plays a song. Don’t look at the screen!</li>
    <li>The team whose turn it is rolls the die or taps <b>🎲 Pick a colour</b>: 1 = pink, 2 = blue, 3 = green, 4 = yellow, 5 and 6 = your choice.</li>
    <li>Do the task for that colour (see below).</li>
    <li>Right? Your team gets the card (without cards: a point). Wrong? The other team may try.</li>
    <li>The first team with <b>8 cards</b> wins. Lots of little ones playing? Play to 5.</li>
  </ol>

  <h2>Who may answer?</h2>
  <ul>
    <li>Look at the sign on the card. With 🐣 the youngest may try first, with ⭐ the 5-year-old and with ⭐⭐ the 8-year-old. If they don’t know, the other kids in the team may try. Only after that may the grown-ups help.</li>
    <li>The youngest player (3 years old) may always get help from an older kid in their own team.</li>
  </ul>

  <h2>The colours for kids</h2>
  <div class="kleuren">
    <div class="kleur roze">
      <h3>🩷 PINK · What is the song called?</h3>
      <p>Say the title. Almost right is right too: the others vote.</p>
      <p class="leeftijd">Age 5: one word from the chorus also counts. Age 3: shout what happens in the song (“a shark!”, “a snowman!”).</p>
    </div>
    <div class="kleur blauw">
      <h3>💙 BLUE · Who sings it?</h3>
      <p>Say who sings it. The name of the film, the series or the character also counts: “Elsa”, “Moana”, “K3”, “Kinderen voor Kinderen”.</p>
      <p class="leeftijd">Ages 3 and 5: “a girl”, “a boy” or “a choir” is already right.</p>
    </div>
    <div class="kleur groen">
      <h3>💚 GREEN · One or more?</h3>
      <p>Is one person singing, or more? Hold up <b>1 finger</b> for one singer, or <b>your whole hand</b> for a group. The card shows 👥 if it is a group.</p>
      <p class="leeftijd">Perfect for the little ones: everyone can do this.</p>
    </div>
    <div class="kleur geel">
      <h3>💛 YELLOW · Sing, hum or dance!</h3>
      <p>Turn the music off. Sing along for a bit or hum the tune (about 5 counts).</p>
      <p class="leeftijd">Age 3: doing the dance or the moves of the song also counts.</p>
    </div>
  </div>

  <h2>Winning the card</h2>
  <ul>
    <li>Turn the card over to check if it was right. The big picture on the back goes with the song, so kids who can’t read yet can see the answer too.</li>
    <li><b>Kids up to 8</b> don’t need to make a timeline. Task right = card for your team.</li>
    <li><b>From 8 up</b> you can make it harder: put your team’s won cards in a row, from old to new (a timeline). Put a new card in the wrong place and you lose it. The year is in the bottom left on the back.</li>
  </ul>

  <h2>🎤 Variant: Grab the Mic</h2>
  <p>Got Hitster Flying Mic (the base with the flying microphone)? Then it becomes a race to be the fastest. You play with the printed cards, and you can mix them with the regular Hitster cards.</p>
  <ol>
    <li>Make two piles: the regular Hitster cards and the Kidster cards. The DJ takes a card from one pile and then from the other, in turn.</li>
    <li>The DJ scans the card and the song starts. Scan Kidster cards with the scan page or the regular camera, not with the Hitster app.</li>
    <li>Recognise the song? Press the button. The microphone flies up. Catch it!</li>
    <li>The base stops on a colour. The team holding the microphone does the task for that colour. So you don’t need a die.</li>
    <li>Right? Your team gets the card. Wrong? The other team may try. The first team with 8 cards wins.</li>
  </ol>
  <ul>
    <li><b>Kids’ card = kids’ turn.</b> With a Kidster card <b>only the kids</b> may press the button and catch the microphone. Grown-ups watch and may not whisper the answer.</li>
    <li>The youngest player doesn’t have to catch. If the youngest presses the button, they may always do the task.</li>
    <li>With a regular Hitster card the grown-ups play as usual, timeline and all. Kids’ cards and regular cards count together.</li>
    <li>Put the cards in the Hitster reveal sleeves. Measure a Hitster card first and set that size on <a href="kaarten.html">the print page</a>.</li>
  </ul>

  <h2>Extra</h2>
  <ul>
    <li><b>Age on the card.</b> Each card shows in the corner who it is for: 🐣 also for age 3, ⭐ from age 5, ⭐⭐ from age 8. Only little ones playing? Take out the ⭐⭐ cards.</li>
    <li><b>Old children’s songs</b> (like “Head, shoulders, knees and toes”) show the year of the recording on the card.</li>
  </ul>

  <p class="tip">Tip for the DJ: hold the phone so the kids can’t see the screen, because Spotify shows the title. Print one sheet first and scan a card as a test.</p>`,
  };

  // Bronnen op de kaarten die in het Engels anders heten.
  const BRON_EN = {
    'Vaiana': 'Moana', 'Vaiana 2': 'Moana 2', 'Songfestival': 'Eurovision', 'Zootropolis 2': 'Zootopia 2',
    'Kinderboekenweek': 'Children’s Book Week', 'WK-lied 2026': 'World Cup song 2026', 'WK-lied 2010': 'World Cup song 2010',
    'tv-serie': 'TV series', 'De Leeuwenkoning': 'The Lion King', 'Verschrikkelijke Ikke 2': 'Despicable Me 2',
    'De kleine zeemeermin': 'The Little Mermaid', 'De Smurfen': 'The Smurfs',
  };

  function browserTaal() {
    const lijst = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ''];
    for (const l of lijst) {
      const kort = String(l).toLowerCase().slice(0, 2);
      if (TALEN.includes(kort)) return kort;
    }
    return 'en';
  }
  function bewaardeTaal() {
    try { const t = localStorage.getItem(OPSLAG); return TALEN.includes(t) ? t : null; } catch (_) { return null; }
  }

  let taal = bewaardeTaal() || browserTaal();
  document.documentElement.lang = taal;
  const origineel = new Map(); // element -> Nederlandse innerHTML

  function t(sleutel, vars) {
    let s = (JS[taal] && JS[taal][sleutel]) ?? JS.nl[sleutel] ?? sleutel;
    if (vars) s = s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));
    return s;
  }

  function vertaalPagina() {
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      if (!origineel.has(el)) origineel.set(el, el.innerHTML);
      const en = HTML_EN[el.dataset.i18n];
      el.innerHTML = taal === 'en' && en != null ? en : origineel.get(el);
    });
    // De <title> van het tabblad.
    const titel = document.querySelector('title[data-i18n]');
    if (titel) document.title = titel.textContent;
    document.querySelectorAll('.taal-keuze button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.taal === taal ? 'true' : 'false'));
  }

  function zet(nieuw) {
    if (!TALEN.includes(nieuw) || nieuw === taal) return;
    taal = nieuw;
    try { localStorage.setItem(OPSLAG, taal); } catch (_) { /* privé-venster */ }
    document.documentElement.lang = taal;
    vertaalPagina();
    window.dispatchEvent(new CustomEvent('kidster-taal', { detail: taal }));
  }

  function maakKnop() {
    const stijl = document.createElement('style');
    stijl.textContent = `
      .taal-keuze { position: absolute; top: .6rem; right: .6rem; z-index: 40; display: flex; background: #fff;
        border: 2px solid #e6dfd2; border-radius: 999px; padding: 2px; box-shadow: 0 2px 8px #0001; font-family: system-ui, sans-serif; }
      .taal-keuze button { font: inherit; font-size: .85rem; font-weight: 800; color: #666; background: none; border: 0;
        border-radius: 999px; padding: .25rem .6rem; cursor: pointer; box-shadow: none; }
      .taal-keuze button[aria-pressed="true"] { background: #2d7ff9; color: #fff; }
      body { padding-top: 3.2rem !important; }
      @media print { .taal-keuze { display: none; } body { padding-top: 0 !important; } }`;
    document.head.append(stijl);
    const groep = document.createElement('div');
    groep.className = 'taal-keuze';
    groep.setAttribute('role', 'group');
    groep.setAttribute('aria-label', 'Taal / Language');
    [['nl', 'NL', 'Nederlands'], ['en', 'EN', 'English']].forEach(([code, label, naam]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.taal = code;
      b.lang = code;
      b.textContent = label;
      b.title = naam;
      b.addEventListener('click', () => zet(code));
      groep.append(b);
    });
    document.body.prepend(groep);
  }

  window.kidsterTaal = {
    get taal() { return taal; },
    t,
    zet,
    bron: (b) => (taal === 'en' && b && BRON_EN[b]) || b,
  };

  function start() { maakKnop(); vertaalPagina(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
