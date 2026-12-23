// Kidster in two languages: Dutch and English.
// - The page opens in the browser's language when that is Dutch or English (otherwise English).
// - When someone picks a language with the language switch, we store it in localStorage.
// - Texts in the HTML are written in Dutch and marked with data-i18n="key". Their English versions
//   are in HTML_EN below. The Dutch text is read from the page itself when it loads.
// - Texts created by JavaScript go through kidsterI18n.t('key', { variables }).
// - On a switch, this file dispatches the 'kidster-language' event on window, so pages can
//   redraw the texts they create themselves.
(function () {
  const LANGUAGES = ['nl', 'en'];
  const STORAGE_KEY = 'kidster-language';
  const OLD_STORAGE_KEY = 'kidster-taal'; // used before the code was in English

  // Texts used by JavaScript (in both languages).
  const STRINGS = {
    nl: {
      'color.pink': '🩷 Roze', 'color.pink.question': 'Hoe heet het liedje?',
      'color.blue': '💙 Blauw', 'color.blue.question': 'Wie zingt het?',
      'color.green': '💚 Groen', 'color.green.question': 'Eén zanger of meer?',
      'color.yellow': '💛 Geel', 'color.yellow.question': 'Zing, neurie of dans!',
      'color.choice': '🌈 Kies zelf', 'color.choice.question': 'Kies zelf een kleur!',
      'app.invalidLink': 'Dat is geen geldige Spotify-link.',
      'flip.title': 'Draai je telefoon om!',
      'flip.sub': 'Leg hem met het scherm naar beneden.',
      'flip.open': '🎵 Open Spotify',
      'flip.cancel': 'Annuleren',
      'flip.soon': 'Spotify gaat zo open…',
      'flip.notOpened': 'Ging Spotify niet open? Tik hieronder op Annuleren en probeer opnieuw.',
      'flip.notPlaying': 'Spotify speelt niet',
      'flip.notPlayingMobile': 'Open de Spotify-app één keer en probeer opnieuw, of tik hieronder (dan zie je wel de titel).',
      'flip.notPlayingDesktop': 'Open Spotify op deze computer en probeer opnieuw, of open het liedje in een nieuw tabblad.',
      'play.counter': 'Liedje {current} van {total}',
      'play.count': '{n} liedjes doen mee',
      'print.count': '{n} kaarten',
      'print.none': 'Geen kaarten: kies minstens één leeftijd en één taal',
      'play.noGroup': 'Kies minstens één leeftijd en één taal',
      'play.hintLinked': 'Druk op de knop. Het liedje speelt via Spotify, de titel blijft geheim.',
      'play.hintPreview': 'Druk op de knop. Een stukje van het liedje speelt hier, de titel blijft geheim.',
      'play.modeFullHint': 'Het hele liedje speelt in Spotify.',
      'play.modePreviewHint': 'Een stukje van 30 seconden speelt hier op de pagina. Je hebt geen Spotify-account nodig.',
      'play.hintFlip': 'Druk op de knop en draai je telefoon om. Dan gaat Spotify open, zonder dat iemand de titel ziet.',
      'play.linked': '✅ Spotify is gekoppeld: liedjes spelen af terwijl deze pagina in beeld blijft.',
      'play.linkHint': 'Heb je Spotify Premium? Koppel het, dan blijft deze pagina in beeld terwijl het liedje speelt.',
      'play.unlink': 'Ontkoppelen',
      'play.link': '🎧 Spotify koppelen',
      'scan.cameraDenied': 'De camera mag niet open. Geef deze site toestemming voor de camera en probeer opnieuw.',
      'scan.noCamera': 'Deze browser kan de camera niet gebruiken.',
      'scan.linked': '✅ Spotify is gekoppeld: het liedje speelt meteen na het scannen.',
      'scan.found': 'Gevonden! Druk op de knop en draai je telefoon om. Dan gaat Spotify open, zonder dat iemand de titel ziet.',
      'scan.foundPreview': 'Gevonden! Druk op de knop. Een stukje van het liedje speelt hier, de titel blijft geheim.',
      'scan.linkHint': 'Heb je Spotify Premium? <a href="speel.html">Koppel Spotify</a> op de speelpagina, dan speelt het liedje meteen na het scannen.',
      'card.subtitle': 'MUZIEKQUIZ',
    },
    en: {
      'color.pink': '🩷 Pink', 'color.pink.question': 'What is the song called?',
      'color.blue': '💙 Blue', 'color.blue.question': 'Who sings it?',
      'color.green': '💚 Green', 'color.green.question': 'One singer or more?',
      'color.yellow': '💛 Yellow', 'color.yellow.question': 'Sing, hum or dance!',
      'color.choice': '🌈 Your choice', 'color.choice.question': 'Pick a colour yourself!',
      'app.invalidLink': 'That is not a valid Spotify link.',
      'flip.title': 'Turn your phone over!',
      'flip.sub': 'Put it down with the screen facing down.',
      'flip.open': '🎵 Open Spotify',
      'flip.cancel': 'Cancel',
      'flip.soon': 'Spotify will open in a moment…',
      'flip.notOpened': 'Didn’t Spotify open? Tap Cancel below and try again.',
      'flip.notPlaying': 'Spotify isn’t playing',
      'flip.notPlayingMobile': 'Open the Spotify app once and try again, or tap below (you will see the title, though).',
      'flip.notPlayingDesktop': 'Open Spotify on this computer and try again, or open the song in a new tab.',
      'play.counter': 'Song {current} of {total}',
      'play.count': '{n} songs in the game',
      'print.count': '{n} cards',
      'print.none': 'No cards: pick at least one age and one language',
      'play.noGroup': 'Pick at least one age and one language',
      'play.hintLinked': 'Press the button. The song plays through Spotify and the title stays secret.',
      'play.hintPreview': 'Press the button. A clip of the song plays right here and the title stays secret.',
      'play.modeFullHint': 'The whole song plays in Spotify.',
      'play.modePreviewHint': 'A 30-second clip plays right here on the page. No Spotify account needed.',
      'play.hintFlip': 'Press the button and turn your phone over. Spotify opens without anyone seeing the title.',
      'play.linked': '✅ Spotify is linked: songs play while this page stays on screen.',
      'play.linkHint': 'Got Spotify Premium? Link it and this page stays on screen while the song plays.',
      'play.unlink': 'Unlink',
      'play.link': '🎧 Link Spotify',
      'scan.cameraDenied': 'The camera could not be opened. Allow this site to use the camera and try again.',
      'scan.noCamera': 'This browser can’t use the camera.',
      'scan.linked': '✅ Spotify is linked: the song plays right after scanning.',
      'scan.found': 'Found it! Press the button and turn your phone over. Spotify opens without anyone seeing the title.',
      'scan.foundPreview': 'Found it! Press the button. A clip of the song plays right here and the title stays secret.',
      'scan.linkHint': 'Got Spotify Premium? <a href="speel.html">Link Spotify</a> on the play page and the song plays right after scanning.',
      'card.subtitle': 'MUSIC QUIZ',
    },
  };

  // English texts for the HTML (data-i18n). The Dutch ones are in the pages themselves.
  const HTML_EN = {
    // Shared
    'nav.home': '🎤 Home',
    'nav.rules': '📖 Rules',
    'nav.play': '🎲 Play',
    'nav.scan': '📷 Scan',
    'nav.print': '🖨️ Print cards',
    'age.3': '🐣 age 3+',
    'age.5': '⭐ age 5+',
    'age.8': '⭐⭐ age 8+',
    'language.nl': '🇳🇱 Dutch',
    'language.en': '🇬🇧 English',

    // Home page
    'home.subtitle': 'MUSIC QUIZ',
    'home.intro': '133 children’s songs for kids aged 3 to 10. Guess the song and do the task for the colour!',
    'home.intro2': 'Play with printed cards or without, just with your phone. Got Hitster Flying Mic? Then play <b>Grab the Mic</b> and catch the flying microphone.',
    'home.pink': '<b>🩷 Pink</b>What is the song called?',
    'home.blue': '<b>💙 Blue</b>Who sings it?',
    'home.green': '<b>💚 Green</b>One singer or more?',
    'home.yellow': '<b>💛 Yellow</b>Sing, hum or dance!',
    'home.play': '🎲 Play without cards',
    'home.scan': '📷 Scan a card',
    'home.print': '🖨️ Print cards',
    'home.rules': '📖 Rules',
    'home.moreProjects': '👋 Want to see more of my projects, or get in touch? Visit <a href="https://seedoubleyou.dev/">seedoubleyou.dev</a>',
    'home.test': 'Test a Spotify link',
    'home.testLabel': 'Spotify link',
    'home.testButton': 'Open in Spotify',

    // Play page
    'play.tabTitle': 'Kidster – play without cards',
    'play.title': '🎲 Play without cards',
    'play.intro': 'The phone picks a different song each time. Choose which songs are in:',
    'play.start': '▶ Start',
    'play.modeLabel': 'How should the song play?',
    'play.modeFull': '🎧 Whole song',
    'play.modePreview': '⏱️ Clip (30 sec)',
    'play.previewTap': 'Can’t hear anything? Press 🔁 Again, or pick 🎧 Whole song below.',
    'play.play': '🎵 Play song',
    'play.guessed': 'Does everyone know it? Do the task for the colour, then reveal the answer.',
    'play.pickColor': '🎲 Pick a colour',
    'play.again': '🔁 Again',
    'play.reveal': '👀 Reveal',
    'play.next': '⏭ Next song',
    'play.other': '🎲 Choose other songs',
    'play.settings': '⚙️ Start over or change settings',
    'play.done': 'All songs played!',
    'play.doneIntro': 'Great listening. Again?',
    'play.reshuffle': '🔀 Shuffle again',

    // Scan page
    'scan.tabTitle': 'Kidster – scan a card',
    'scan.title': '📷 Scan a card',
    'scan.intro': 'Take a card, hold the QR code up to the camera and listen. Don’t look at the back!',
    'scan.scan': '📷 Scan card',
    'scan.square': 'Hold the QR code inside the square.',
    'scan.cancel': 'Cancel',
    'scan.play': '🎵 Play song',
    'scan.playing': 'Does everyone know it? Do the task for the colour, then turn the card over.',
    'scan.next': '📷 Next card',

    // Print page
    'print.tabTitle': 'Kidster – print cards',
    'print.title': '🖨️ Print cards',
    'print.instructions': 'Print on A4, <b>double-sided, flip on the long edge</b>, at 100% (not “fit to page”). Use thick paper (200 gsm or more) and cut along the dotted lines.',
    'print.print': '🖨️ Print',
    'print.size': 'Card size',
    'print.fronts': 'fronts',
    'print.backs': 'backs',
    'print.tip': 'Playing Grab the Mic with Hitster Flying Mic? Measure a regular Hitster card and enter that size, so the cards fit the sleeves. No double-sided printer? Print only the fronts first, put the stack back in and then print only the backs.',
    'print.filters': 'Which cards do you want to print?',
    'print.preview': 'This is what the sheets look like 👇',

    // Rules page
    'rules.tabTitle': 'Kidster – rules',
    'rules.body': `
  <h1>📖 Rules</h1>
  <p class="sub"><b>Kidster</b>: a music quiz with 133 children’s songs, for kids aged 3 to 10 together with the grown-ups. All you need is a phone with Spotify. Got Hitster Flying Mic? Then you can also play the <b>Grab the Mic</b> variant, with the flying microphone.</p>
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
  <div class="colors">
    <div class="color pink">
      <h3>🩷 PINK · What is the song called?</h3>
      <p>Say the title. Almost right is right too: the others vote.</p>
      <p class="age">Age 5: one word from the chorus also counts. Age 3: shout what happens in the song (“a shark!”, “a snowman!”).</p>
    </div>
    <div class="color blue">
      <h3>💙 BLUE · Who sings it?</h3>
      <p>Say who sings it. The name of the film, the series or the character also counts: “Elsa”, “Moana”, “K3”, “Kinderen voor Kinderen”.</p>
      <p class="age">Ages 3 and 5: “a girl”, “a boy” or “a choir” is already right.</p>
    </div>
    <div class="color green">
      <h3>💚 GREEN · One or more?</h3>
      <p>Is one person singing, or more? Hold up <b>1 finger</b> for one singer, or <b>your whole hand</b> for a group. The card shows 👥 if it is a group.</p>
      <p class="age">Perfect for the little ones: everyone can do this.</p>
    </div>
    <div class="color yellow">
      <h3>💛 YELLOW · Sing, hum or dance!</h3>
      <p>Turn the music off. Sing along for a bit or hum the tune (about 5 counts).</p>
      <p class="age">Age 3: doing the dance or the moves of the song also counts.</p>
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

  // Sources on the cards that have a different name in English.
  const SOURCES_EN = {
    'Vaiana': 'Moana', 'Vaiana 2': 'Moana 2', 'Songfestival': 'Eurovision', 'Zootropolis 2': 'Zootopia 2', 'Zootropolis': 'Zootopia',
    'Kinderboekenweek': 'Children’s Book Week', 'WK-lied 2026': 'World Cup song 2026', 'WK-lied 2010': 'World Cup song 2010',
    'tv-serie': 'TV series', 'De Leeuwenkoning': 'The Lion King', 'Verschrikkelijke Ikke 2': 'Despicable Me 2',
    'De kleine zeemeermin': 'The Little Mermaid', 'De Smurfen': 'The Smurfs',
    'Jungle Boek': 'The Jungle Book', 'Minecraft-film': 'A Minecraft Movie', 'Super Mario Bros. Film': 'The Super Mario Bros. Movie',
    'Koningsspelen': 'King’s Games', 'Belle en het Beest': 'Beauty and the Beast', 'Assepoester': 'Cinderella',
  };

  function browserLanguage() {
    const list = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ''];
    for (const l of list) {
      const short = String(l).toLowerCase().slice(0, 2);
      if (LANGUAGES.includes(short)) return short;
    }
    return 'en';
  }
  function storedLanguage() {
    try {
      const l = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(OLD_STORAGE_KEY);
      return LANGUAGES.includes(l) ? l : null;
    } catch (_) { return null; }
  }

  let language = storedLanguage() || browserLanguage();
  document.documentElement.lang = language;
  const dutchHtml = new Map(); // element -> its Dutch innerHTML

  function t(key, vars) {
    let s = (STRINGS[language] && STRINGS[language][key]) ?? STRINGS.nl[key] ?? key;
    if (vars) s = s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));
    return s;
  }

  function translatePage() {
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      if (!dutchHtml.has(el)) dutchHtml.set(el, el.innerHTML);
      const en = HTML_EN[el.dataset.i18n];
      el.innerHTML = language === 'en' && en != null ? en : dutchHtml.get(el);
    });
    // The browser tab title.
    const title = document.querySelector('title[data-i18n]');
    if (title) document.title = title.textContent;
    document.querySelectorAll('.language-switch').forEach((b) => {
      const other = language === 'nl' ? 'en' : 'nl';
      b.lang = other;
      b.textContent = other === 'en' ? '🌐 EN' : '🌐 NL';
      b.title = other === 'en' ? 'English' : 'Nederlands';
      b.setAttribute('aria-label', other === 'en' ? 'Switch to English' : 'Schakel naar Nederlands');
    });
  }

  function setLanguage(next) {
    if (!LANGUAGES.includes(next) || next === language) return;
    language = next;
    try { localStorage.setItem(STORAGE_KEY, language); localStorage.removeItem(OLD_STORAGE_KEY); } catch (_) { /* private window */ }
    document.documentElement.lang = language;
    translatePage();
    window.dispatchEvent(new CustomEvent('kidster-language', { detail: language }));
  }

  // The language switch is a pill in the page's menu bar (same style as Home and Rules).
  // It shows the language you switch to: "🌐 EN" or "🌐 NL".
  function addSwitch() {
    const style = document.createElement('style');
    style.textContent = `
      nav button.language-switch { font: inherit; font-size: .95rem; font-weight: 700; color: #222; background: #fbf7ef;
        border: 0; border-radius: 999px; padding: .35rem .9rem; cursor: pointer; box-shadow: none; line-height: inherit; }
      nav button.language-switch:hover { background: #f1e9da; }
      @media print { .language-switch { display: none; } }`;
    document.head.append(style);
    const nav = document.querySelector('nav');
    if (!nav) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'language-switch';
    button.addEventListener('click', () => setLanguage(language === 'nl' ? 'en' : 'nl'));
    nav.append(button);
  }

  window.kidsterI18n = {
    get language() { return language; },
    t,
    setLanguage,
    source: (s) => (language === 'en' && s && SOURCES_EN[s]) || s,
  };

  function init() { addSwitch(); translatePage(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
