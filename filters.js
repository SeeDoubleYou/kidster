// Song filters (age and language), shared by the play page and the print page.
// A page has toggle buttons with class "filter" and either data-age (3, 5, 8) or data-language (nl, en).
// The choice is stored in localStorage, so both pages start with the same filters.
const kidsterFilters = (() => {
  const STORAGE_KEY = 'kidster-filters';
  const OLD_PLAY_KEY = 'kidster-play'; // the play page used to store only the ages here

  const buttons = () => [...document.querySelectorAll('.filter')];
  const isOn = (b) => b.getAttribute('aria-pressed') === 'true';

  function ages() { return buttons().filter((b) => b.dataset.age && isOn(b)).map((b) => +b.dataset.age); }
  function languages() { return buttons().filter((b) => b.dataset.language && isOn(b)).map((b) => b.dataset.language); }

  function cards() {
    const a = ages(), l = languages();
    return CARDS.filter((c) => a.includes(c.age) && l.includes(cardLanguage(c)));
  }

  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ ages: ages(), languages: languages() })); } catch (_) { /* private window */ }
  }

  function load() {
    try {
      const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (stored) return stored;
      const old = JSON.parse(localStorage.getItem(OLD_PLAY_KEY));
      if (old && Array.isArray(old.filters)) return { ages: old.filters };
    } catch (_) { /* nothing stored, or broken */ }
    return {};
  }

  // Restores the stored choice and calls onChange after every click.
  function init(onChange) {
    const stored = load();
    buttons().forEach((b) => {
      if (b.dataset.age && Array.isArray(stored.ages)) b.setAttribute('aria-pressed', String(stored.ages.includes(+b.dataset.age)));
      if (b.dataset.language && Array.isArray(stored.languages)) b.setAttribute('aria-pressed', String(stored.languages.includes(b.dataset.language)));
      b.addEventListener('click', () => {
        b.setAttribute('aria-pressed', String(!isOn(b)));
        save();
        onChange();
      });
    });
    save(); // also moves an old play-page choice to the shared place
  }

  return { init, cards };
})();
