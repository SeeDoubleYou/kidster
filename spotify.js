// Optionele Spotify-koppeling (alleen met Spotify Premium).
// Als je gekoppeld bent, start de site het liedje in je Spotify-app via Spotify Connect,
// terwijl de site zelf in beeld blijft. Zonder koppeling opent de site gewoon een Spotify-link.
//
// Instellen: maak een app op https://developer.spotify.com/dashboard met als Redirect URI
// precies het adres van speel.html (zie REDIRECT hieronder), vink "Web API" aan,
// zet de Client ID hieronder en voeg onder "User Management" de mensen toe die mogen koppelen
// (in Development Mode maximaal 5 mensen, allemaal met Premium).
(function () {
  const CLIENT_ID = '7dc678e550414896b7f142388df033bf';
  // Altijd precies speel.html, ook als de pagina zonder .html of met iets erachter is geopend.
  const REDIRECT = new URL('speel.html', location.origin + location.pathname).href;
  const SCOPES = 'user-modify-playback-state user-read-playback-state';
  const OPSLAG = 'kidster-spotify';

  function laad() { try { return JSON.parse(localStorage.getItem(OPSLAG)) || null; } catch (_) { return null; } }
  function bewaar(t) { if (t) localStorage.setItem(OPSLAG, JSON.stringify(t)); else localStorage.removeItem(OPSLAG); }

  function willekeurig(n) {
    const a = new Uint8Array(n); crypto.getRandomValues(a);
    return btoa(String.fromCharCode(...a)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  async function challenge(verifier) {
    const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier));
    return btoa(String.fromCharCode(...new Uint8Array(hash))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  async function tokenAanvraag(params) {
    const r = await fetch('https://accounts.spotify.com/api/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ client_id: CLIENT_ID, ...params }),
    });
    if (!r.ok) throw new Error('token ' + r.status);
    const j = await r.json();
    const oud = laad() || {};
    const t = { toegang: j.access_token, ververs: j.refresh_token || oud.ververs, tot: Date.now() + (j.expires_in - 60) * 1000 };
    bewaar(t);
    return t;
  }

  async function geldigToken() {
    let t = laad();
    if (!t) return null;
    if (Date.now() > t.tot) {
      try { t = await tokenAanvraag({ grant_type: 'refresh_token', refresh_token: t.ververs }); }
      catch (_) { bewaar(null); return null; }
    }
    return t.toegang;
  }

  async function api(pad, opties = {}) {
    const token = await geldigToken();
    if (!token) throw new Error('niet gekoppeld');
    return fetch('https://api.spotify.com/v1' + pad, { ...opties, headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' } });
  }

  window.kidsterSpotify = {
    beschikbaar: () => !!CLIENT_ID,
    gekoppeld: () => !!CLIENT_ID && !!laad(),

    async koppel() {
      const verifier = willekeurig(64);
      sessionStorage.setItem('kidster-spotify-verifier', verifier);
      const q = new URLSearchParams({
        client_id: CLIENT_ID, response_type: 'code', redirect_uri: REDIRECT, scope: SCOPES,
        code_challenge_method: 'S256', code_challenge: await challenge(verifier),
      });
      location.href = 'https://accounts.spotify.com/authorize?' + q;
    },

    ontkoppel() { bewaar(null); },

    // Aanroepen bij het laden: rondt het inloggen af als we terugkomen van Spotify.
    async verwerkTerugkomst() {
      const p = new URLSearchParams(location.search);
      if (!p.has('code') && !p.has('error')) return false;
      history.replaceState(null, '', REDIRECT);
      const verifier = sessionStorage.getItem('kidster-spotify-verifier');
      if (!p.has('code') || !verifier) return false;
      try {
        await tokenAanvraag({ grant_type: 'authorization_code', code: p.get('code'), redirect_uri: REDIRECT, code_verifier: verifier });
        return true;
      } catch (_) { return false; } finally { sessionStorage.removeItem('kidster-spotify-verifier'); }
    },

    // Speel een nummer af op een Spotify-apparaat. Geeft true terug als het lukte.
    // Lukt het niet (bijvoorbeeld omdat de Spotify-app nog niet open is), dan false.
    async speel(trackId) {
      try {
        const d = await api('/me/player/devices');
        if (!d.ok) return false;
        const { devices = [] } = await d.json();
        const kies = devices.find((x) => x.is_active) ||
          devices.find((x) => /smartphone/i.test(x.type) && /Android|iPhone/i.test(navigator.userAgent)) ||
          devices.find((x) => /computer/i.test(x.type)) || devices[0];
        if (!kies) return false;
        const r = await api('/me/player/play?device_id=' + encodeURIComponent(kies.id), {
          method: 'PUT', body: JSON.stringify({ uris: ['spotify:track:' + trackId] }),
        });
        return r.ok || r.status === 204;
      } catch (_) { return false; }
    },

    async pauze() { try { await api('/me/player/pause', { method: 'PUT' }); } catch (_) {} },
  };
})();
