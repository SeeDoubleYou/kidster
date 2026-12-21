// Optional Spotify link (Spotify Premium only).
// Once linked, the site starts the song in your Spotify app through Spotify Connect,
// while the site itself stays on screen. Without a link the site just opens a Spotify link.
//
// Setup: create an app at https://developer.spotify.com/dashboard with exactly the address of
// speel.html as Redirect URI (see REDIRECT below), tick "Web API", put the Client ID below and add
// the people who may link under "User Management" (in Development Mode at most 5 people, all with Premium).
(function () {
  const CLIENT_ID = '7dc678e550414896b7f142388df033bf';
  // Always exactly speel.html, also when the page was opened without .html or with something after it.
  const REDIRECT = new URL('speel.html', location.origin + location.pathname).href;
  const SCOPES = 'user-modify-playback-state user-read-playback-state';
  const STORAGE_KEY = 'kidster-spotify';
  const VERIFIER_KEY = 'kidster-spotify-verifier';

  // Tokens: { access, refresh, expires }. Before the code was in English the fields were
  // called { toegang, ververs, tot }; read those too so nobody has to link again.
  function load() {
    try {
      const t = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (!t) return null;
      if (t.toegang) return { access: t.toegang, refresh: t.ververs, expires: t.tot };
      return t;
    } catch (_) { return null; }
  }
  function save(t) { if (t) localStorage.setItem(STORAGE_KEY, JSON.stringify(t)); else localStorage.removeItem(STORAGE_KEY); }

  function randomString(n) {
    const a = new Uint8Array(n); crypto.getRandomValues(a);
    return btoa(String.fromCharCode(...a)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  async function challenge(verifier) {
    const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier));
    return btoa(String.fromCharCode(...new Uint8Array(hash))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  async function requestToken(params) {
    const r = await fetch('https://accounts.spotify.com/api/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ client_id: CLIENT_ID, ...params }),
    });
    if (!r.ok) throw new Error('token ' + r.status);
    const j = await r.json();
    const old = load() || {};
    const t = { access: j.access_token, refresh: j.refresh_token || old.refresh, expires: Date.now() + (j.expires_in - 60) * 1000 };
    save(t);
    return t;
  }

  async function validToken() {
    let t = load();
    if (!t) return null;
    if (Date.now() > t.expires) {
      try { t = await requestToken({ grant_type: 'refresh_token', refresh_token: t.refresh }); }
      catch (_) { save(null); return null; }
    }
    return t.access;
  }

  async function api(path, options = {}) {
    const token = await validToken();
    if (!token) throw new Error('not linked');
    return fetch('https://api.spotify.com/v1' + path, { ...options, headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' } });
  }

  window.kidsterSpotify = {
    isAvailable: () => !!CLIENT_ID,
    isLinked: () => !!CLIENT_ID && !!load(),

    async link() {
      const verifier = randomString(64);
      sessionStorage.setItem(VERIFIER_KEY, verifier);
      const q = new URLSearchParams({
        client_id: CLIENT_ID, response_type: 'code', redirect_uri: REDIRECT, scope: SCOPES,
        code_challenge_method: 'S256', code_challenge: await challenge(verifier),
      });
      location.href = 'https://accounts.spotify.com/authorize?' + q;
    },

    unlink() { save(null); },

    // Call on load: finishes the login when we come back from Spotify.
    async handleRedirect() {
      const p = new URLSearchParams(location.search);
      if (!p.has('code') && !p.has('error')) return false;
      history.replaceState(null, '', REDIRECT);
      const verifier = sessionStorage.getItem(VERIFIER_KEY);
      if (!p.has('code') || !verifier) return false;
      try {
        await requestToken({ grant_type: 'authorization_code', code: p.get('code'), redirect_uri: REDIRECT, code_verifier: verifier });
        return true;
      } catch (_) { return false; } finally { sessionStorage.removeItem(VERIFIER_KEY); }
    },

    // Plays a track on a Spotify device. Returns true when it worked, false when it didn't
    // (for example because the Spotify app isn't open yet).
    async play(trackId) {
      try {
        const d = await api('/me/player/devices');
        if (!d.ok) return false;
        const { devices = [] } = await d.json();
        const device = devices.find((x) => x.is_active) ||
          devices.find((x) => /smartphone/i.test(x.type) && /Android|iPhone/i.test(navigator.userAgent)) ||
          devices.find((x) => /computer/i.test(x.type)) || devices[0];
        if (!device) return false;
        const r = await api('/me/player/play?device_id=' + encodeURIComponent(device.id), {
          method: 'PUT', body: JSON.stringify({ uris: ['spotify:track:' + trackId] }),
        });
        return r.ok || r.status === 204;
      } catch (_) { return false; }
    },

    async pause() { try { await api('/me/player/pause', { method: 'PUT' }); } catch (_) {} },
  };
})();
