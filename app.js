// Zet een Spotify-link of -URI om naar een https-link die op telefoon de app opent.
function naarSpotifyUrl(invoer) {
  const tekst = invoer.trim();
  const uri = tekst.match(/^spotify:(track|album|playlist|artist|episode|show):([A-Za-z0-9]+)$/);
  if (uri) return `https://open.spotify.com/${uri[1]}/${uri[2]}`;
  try {
    const url = new URL(tekst);
    if (url.protocol === 'https:' && url.hostname === 'open.spotify.com') return url.href;
  } catch (_) { /* geen geldige URL */ }
  return null;
}

function openSpotify(invoer) {
  const url = naarSpotifyUrl(invoer);
  if (url) window.open(url, '_blank', 'noopener');
  return url;
}

const form = document.getElementById('spotify-form');
if (form) {
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const melding = document.getElementById('melding');
    const ok = openSpotify(document.getElementById('spotify-url').value);
    melding.textContent = ok ? '' : 'Dat is geen geldige Spotify-link.';
  });
}
