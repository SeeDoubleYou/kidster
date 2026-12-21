// Kidster player: plays a song in Spotify without the kids seeing the title.
// After a tap: "Turn your phone over". Once the phone lies screen down, or after 3 seconds
// (when the phone can't sense being turned over), Spotify opens.
// This has to happen within about 5 seconds of the tap, otherwise the phone won't allow it.
(function () {
  const t = (key) => window.kidsterI18n.t(key);
  const COUNTDOWN = 3;      // seconds to count down when turning over can't be measured
  const MAX_WAIT = 4500;    // ms: open anyway after this (within the 5 seconds of the tap)

  // Phone or tablet? Only those can be turned over; on a computer we open Spotify in a new tab.
  const MOBILE = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); // iPad pretends to be a Mac

  function spotifyLink(id) {
    const web = `https://open.spotify.com/track/${id}`;
    if (/Android/i.test(navigator.userAgent)) {
      // Opens the Spotify app directly; without the app it falls back to the website.
      return `intent://track/${id}#Intent;scheme=spotify;package=com.spotify.music;S.browser_fallback_url=${encodeURIComponent(web)};end`;
    }
    return web;
  }

  function flipScreen() {
    let s = document.getElementById('flip-screen');
    if (s) { setButtonTexts(s); return s; }
    s = document.createElement('div');
    s.id = 'flip-screen';
    s.innerHTML = `
      <div class="flip-inner">
        <div class="flip-phone" aria-hidden="true">📱</div>
        <p class="flip-title"></p>
        <p class="flip-sub"></p>
        <div class="flip-count" aria-live="polite"></div>
        <button class="flip-open btn btn-green" type="button" hidden></button>
        <button class="flip-cancel" type="button"></button>
      </div>`;
    document.body.append(s);
    setButtonTexts(s);
    return s;
  }
  function setButtonTexts(s) {
    s.querySelector('.flip-open').textContent = t('flip.open');
    s.querySelector('.flip-cancel').textContent = t('flip.cancel');
  }

  // Ask (on iPhone) for permission to use the motion sensor. Must happen inside a tap.
  async function requestSensor() {
    const D = window.DeviceOrientationEvent;
    if (!D) return false;
    if (typeof D.requestPermission === 'function') {
      try { return (await D.requestPermission()) === 'granted'; } catch (_) { return false; }
    }
    return true;
  }

  // card: an item from CARDS.
  // options.started: called right before Spotify opens (to save the state: the browser may
  //   forget the page while Spotify plays).
  // options.back: called when you come back from Spotify.
  // options.cancel: called when the flip screen is cancelled.
  window.kidsterPlay = function (card, options = {}) {
    const SP = window.kidsterSpotify;
    const linked = SP && SP.isLinked();
    if (linked) {
      // With Spotify linked: play right away through Spotify Connect. The site stays visible and
      // doesn't show the title, so no need to turn the phone over.
      if (options.started) options.started();
      if (options.back) options.back();
      SP.play(card.spotify).then((ok) => {
        if (ok) return;
        const screen = flipScreen();
        screen.querySelector('.flip-title').textContent = t('flip.notPlaying');
        screen.querySelector('.flip-sub').textContent = t(MOBILE ? 'flip.notPlayingMobile' : 'flip.notPlayingDesktop');
        screen.querySelector('.flip-count').textContent = '';
        const button = screen.querySelector('.flip-open');
        button.hidden = false;
        button.onclick = () => {
          screen.classList.remove('on');
          if (MOBILE) location.href = spotifyLink(card.spotify);
          else window.open(`https://open.spotify.com/track/${card.spotify}?go=1`, '_blank');
        };
        screen.querySelector('.flip-cancel').onclick = () => screen.classList.remove('on');
        screen.classList.add('on');
      });
      return;
    }
    if (!MOBILE) {
      // Computer: open in a new tab right away, inside the click, or the browser blocks it.
      // ?go=1 asks Spotify to start playing (doesn't always work; then just press play).
      if (options.started) options.started();
      const tab = window.open(`https://open.spotify.com/track/${card.spotify}?go=1`, '_blank');
      if (!tab) location.href = `https://open.spotify.com/track/${card.spotify}`;
      if (options.back) options.back();
      return;
    }
    const screen = flipScreen();
    const count = screen.querySelector('.flip-count');
    const sub = screen.querySelector('.flip-sub');
    screen.querySelector('.flip-title').textContent = t('flip.title');
    screen.querySelector('.flip-open').hidden = true;
    let done = false, timers = [], measured = false;

    function cleanUp() {
      timers.forEach(clearTimeout); timers = [];
      window.removeEventListener('deviceorientation', onOrientation);
    }
    function goToSpotify() {
      if (done) return; done = true; cleanUp();
      count.textContent = '🎵';
      const back = () => {
        if (document.visibilityState !== 'visible') return;
        document.removeEventListener('visibilitychange', back);
        screen.classList.remove('on');
        if (options.back) options.back();
      };
      document.addEventListener('visibilitychange', back);
      if (options.started) options.started();
      location.href = spotifyLink(card.spotify);
      // Spotify didn't open (the page stayed visible)? Then offer a way back to the game.
      setTimeout(() => {
        if (document.visibilityState === 'visible' && screen.classList.contains('on')) sub.textContent = t('flip.notOpened');
      }, 4000);
    }
    function onOrientation(e) {
      if (e.beta == null) return;
      measured = true;
      if (Math.abs(e.beta) > 150) goToSpotify(); // screen facing down
    }
    function countDown(n) {
      if (done) return;
      count.textContent = n;
      if (n <= 0) { goToSpotify(); return; }
      timers.push(setTimeout(() => countDown(n - 1), 1000));
    }

    screen.querySelector('.flip-cancel').onclick = () => { done = true; cleanUp(); screen.classList.remove('on'); if (options.cancel) options.cancel(); };
    sub.textContent = t('flip.sub');
    count.textContent = '';
    screen.classList.add('on');

    requestSensor().then((allowed) => {
      if (done) return;
      if (allowed) window.addEventListener('deviceorientation', onOrientation);
      // No sensor data after half a second? Then just count down.
      timers.push(setTimeout(() => {
        if (!measured) { sub.textContent = t('flip.soon'); countDown(COUNTDOWN); }
        else countDown(Math.floor((MAX_WAIT - 500) / 1000)); // opens earlier as soon as it is turned over
      }, 500));
    });
  };

  // Die for the colour (when playing without the flying microphone).
  // Roll 1-4 = a colour, 5 and 6 = your choice.
  const COLORS = ['pink', 'blue', 'green', 'yellow', 'choice', 'choice'];
  function showColor(result) {
    const color = result.dataset.color;
    if (!color) return;
    result.className = 'color-result ' + color;
    result.innerHTML = '';
    const b = document.createElement('b'); b.textContent = t('color.' + color);
    result.append(b, document.createTextNode(t('color.' + color + '.question')));
  }
  window.kidsterColorDie = function (button, result) {
    button.addEventListener('click', () => {
      result.dataset.color = COLORS[Math.floor(Math.random() * 6)];
      showColor(result);
      result.hidden = false;
    });
    window.addEventListener('kidster-language', () => showColor(result));
  };
  window.kidsterClearColor = function (result) { result.hidden = true; };
})();
