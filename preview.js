// Preview mode: plays a short clip of the song on the play page itself, through Spotify's
// official embedded player (the iFrame API). No Spotify account or app is needed: without a
// login the embed plays Spotify's own 30-second preview. If someone is logged in to Spotify in
// this browser the embed may play the whole song, so we stop it ourselves after 30 seconds.
//
// The embedded player shows the cover art and the title, so our own cover lies over all of it
// and the page starts the player itself. Browsers that don't allow that (some Safari versions)
// can play the whole song instead.
(function () {
  const CLIP_MS = 30000;
  const API_URL = 'https://open.spotify.com/embed/iframe-api/v1';

  let box = null;          // the element holding the embed and the cover
  let controller = null;   // Spotify's EmbedController
  let ready = null;        // promise resolving to the controller
  let loadedId = null;
  let wantPlay = false;
  let started = false;     // did playback start since the last play()?
  let onState = () => {};

  function loadApi() {
    if (ready) return ready;
    ready = new Promise((resolve, reject) => {
      window.onSpotifyIframeApiReady = (IFrameAPI) => {
        const target = box.querySelector('.preview-embed');
        IFrameAPI.createController(target, { width: '100%', height: 80, uri: 'spotify:track:' + loadedId }, (c) => {
          controller = c;
          // The page starts the player itself, so the iframe needs permission to autoplay.
          const frame = box.querySelector('iframe');
          if (frame && !/autoplay/.test(frame.allow || '')) {
            frame.allow = ((frame.allow ? frame.allow + '; ' : '') + 'autoplay').trim();
            frame.src = frame.src; // the permission only applies after reloading the frame
          }
          c.addListener('playback_started', () => { started = true; onState({ playing: true }); });
          c.addListener('playback_update', (e) => {
            const d = e.data || {};
            if (!d.isPaused && d.position >= CLIP_MS) c.pause();
            const length = Math.min(d.duration || CLIP_MS, CLIP_MS);
            onState({ playing: !d.isPaused, progress: Math.min(1, (d.position || 0) / length) });
          });
          let first = true;
          c.addListener('ready', () => {
            if (!first) return;
            first = false;
            resolve(c);
          });
        });
      };
      const s = document.createElement('script');
      s.src = API_URL; s.async = true;
      s.onerror = () => reject(new Error('Spotify embed could not load'));
      document.head.append(s);
    });
    return ready;
  }

  // Whole song ('full') or clip ('preview'): one choice for the play page and the scan page.
  const MODE_KEY = 'kidster-playback';
  function getMode() { try { return localStorage.getItem(MODE_KEY) === 'preview' ? 'preview' : 'full'; } catch (_) { return 'full'; } }

  window.kidsterPreview = {
    getMode,
    setMode(mode) { try { localStorage.setItem(MODE_KEY, mode); } catch (_) { /* private window */ } },

    // container: an element with a .preview-embed child (replaced by Spotify's iframe).
    // stateCallback({ playing, progress }) is called while the clip plays.
    init(container, stateCallback) { box = container; onState = stateCallback || onState; },

    // Prepares a song, so that play() starts quickly.
    load(trackId) {
      if (trackId === loadedId && controller) return;
      loadedId = trackId;
      if (controller) controller.loadUri('spotify:track:' + trackId);
      else loadApi().catch(() => {});
    },

    // Starts the clip from the beginning. Resolves to true when it started, false when the
    // browser didn't allow it within a few seconds (then the person taps the play button).
    async play(trackId) {
      this.load(trackId);
      started = false; wantPlay = true;
      let c;
      const timeout = new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), 6000));
      try { c = await Promise.race([loadApi(), timeout]); } catch (_) { return false; }
      if (!wantPlay) return false;
      c.seek(0);
      c.play();
      for (let i = 0; i < 30 && !started; i++) await new Promise((r) => setTimeout(r, 100));
      return started;
    },

    pause() { wantPlay = false; if (controller) controller.pause(); },
  };
})();
