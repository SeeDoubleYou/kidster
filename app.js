// Turns a Spotify link or URI into an https link that opens the app on a phone.
function toSpotifyUrl(input) {
  const text = input.trim();
  const uri = text.match(/^spotify:(track|album|playlist|artist|episode|show):([A-Za-z0-9]+)$/);
  if (uri) return `https://open.spotify.com/${uri[1]}/${uri[2]}`;
  try {
    const url = new URL(text);
    if (url.protocol === 'https:' && url.hostname === 'open.spotify.com') return url.href;
  } catch (_) { /* not a valid URL */ }
  return null;
}

function openSpotify(input) {
  const url = toSpotifyUrl(input);
  if (url) window.open(url, '_blank', 'noopener');
  return url;
}

const form = document.getElementById('spotify-form');
if (form) {
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const message = document.getElementById('message');
    const ok = openSpotify(document.getElementById('spotify-url').value);
    message.textContent = ok ? '' : kidsterI18n.t('app.invalidLink');
  });
}
