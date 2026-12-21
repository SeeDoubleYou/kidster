// The 50 Kidster cards.
// spotify: track id (checked on open.spotify.com). year: release year; for Disney songs, the year of the film.
// group: true when more than one artist sings (duets too), for the green task.
// age: 3 = also for age 3, 5 = from age 5, 8 = from age 8.
// language: the language that is sung, when it is not Dutch ('en' English, 'es' Spanish); see cardLanguage.
// title, artist and source are shown as is; i18n.js translates some sources (film names) to English.
const CARDS = [
  { number: 1, emoji: '🎤', title: 'Golden', artist: 'HUNTR/X', year: 2025, source: 'KPop Demon Hunters', group: true, age: 5, language: 'en', spotify: '5Cp75TUMrHF6c8xbhdligS' },
  { number: 2, emoji: '❄️', title: 'Laat het los', artist: 'Willemijn Verkaik', year: 2013, source: 'Frozen', group: false, age: 3, spotify: '4KO8yJy2TjoS8jRsh2iQ8m' },
  { number: 3, emoji: '🦈', title: 'Haai alarm!', artist: 'Kinderen voor Kinderen', year: 2017, group: true, age: 5, spotify: '1UNPhZIFj0wT6BZJLcIJnT' },
  { number: 4, emoji: '😎', title: 'Bad', artist: 'Michael Jackson', year: 1987, group: false, age: 8, language: 'en', spotify: '5lWFrW5T3JtxVCLDb7etPu' },
  { number: 5, emoji: '🐠', title: 'Baby haai', artist: 'Minidisco', year: 2019, group: true, age: 3, spotify: '1jCUMNbD1IWWdtXS3M9rG6' },
  { number: 6, emoji: '🪝', title: 'Geen dank hoor', artist: 'René van Kooten', year: 2016, source: 'Vaiana', group: false, age: 5, spotify: '3np11otqJqNGPcvYBPuFzg' },
  { number: 7, emoji: '🗺️', title: 'Europapa', artist: 'Joost', year: 2024, source: 'Songfestival', group: false, age: 5, spotify: '0uHrMbMv3c78398pIANDqR' },
  { number: 8, emoji: '🌈', title: 'Alle kleuren', artist: 'K3', year: 2000, group: true, age: 3, spotify: '5ZCmdoN5EPtC1s4rX0Y7AG' },
  { number: 9, emoji: '🚀', title: 'Supersonisch', artist: 'JOB', year: 2026, group: false, age: 8, spotify: '2vKDngbMTg8d1ATZIYAbUr' },
  { number: 10, emoji: '🏃', title: 'Bewegen is gezond', artist: 'Kinderen voor Kinderen', year: 2013, group: true, age: 5, spotify: '7FNEAcA0NuSjh4Sv1IWB0c' },
  { number: 11, emoji: '🙆', title: 'Hoofd, schouders, knie en teen', artist: 'Juf Roos', year: 2015, group: false, age: 3, spotify: '1Sa4Pbf15yPm2HgfxnKdwh' },
  { number: 12, emoji: '🐰', title: 'Zoo', artist: 'Shakira', year: 2025, source: 'Zootropolis 2', group: false, age: 5, language: 'en', spotify: '6aoJh8zwnee5dwdAo9L85D' },
  { number: 13, emoji: '🚨', title: 'Noodgeval', artist: 'Goldband', year: 2021, group: true, age: 8, spotify: '2LcmbuYX7tyR4DWy3b273L' },
  { number: 14, emoji: '⛄', title: 'Zullen wij een sneeuwpop maken', artist: 'Anna en Elsa', year: 2013, source: 'Frozen', group: true, age: 3, spotify: '0fSOfMnfsHkof3YDLDo09K' },
  { number: 15, emoji: '🙋', title: 'Macarena', artist: 'Los del Río', year: 1993, group: true, age: 5, language: 'es', spotify: '6mhw2fEPH4fMF0wolNm96e' },
  { number: 16, emoji: '🔦', title: 'Spot aan', artist: 'Kinderen voor Kinderen', year: 2026, source: 'Kinderboekenweek', group: true, age: 5, spotify: '5AAfz7AVcO8BBwOknCKZ1Y' },
  { number: 17, emoji: '🌴', title: 'Oya lélé', artist: 'K3', year: 2003, group: true, age: 3, spotify: '25brT5xsqdKuoZqvz3Ubrn' },
  { number: 18, emoji: '⚽', title: 'Dai Dai', artist: 'Shakira & Burna Boy', year: 2026, source: 'WK-lied 2026', group: true, age: 8, language: 'en', spotify: '0kosUz0jePvjiz4ctmR6wL' },
  { number: 19, emoji: '☀️', title: 'Zomer', artist: 'Carlo Boszhard (Olaf)', year: 2013, source: 'Frozen', group: false, age: 5, spotify: '3HLFgil12ImXOp55HOTOPp' },
  { number: 20, emoji: '✨', title: 'Twinkel twinkel kleine ster', artist: 'Juf Roos', year: 2020, group: false, age: 3, spotify: '6hNAN9vxh2DK0ovYvLmJ4t' },
  { number: 21, emoji: '🎉', title: 'Ola ole olee', artist: 'Kinderen voor Kinderen', year: 2026, group: true, age: 5, spotify: '0Ul3G0uGWfI2qPYjVVv4ix' },
  { number: 22, emoji: '🥤', title: 'Soda Pop', artist: 'Saja Boys', year: 2025, source: 'KPop Demon Hunters', group: true, age: 8, language: 'en', spotify: '02sy7FAs8dkDNYsHp4Ul3f' },
  { number: 23, emoji: '🌊', title: 'Ooit zal ik gaan', artist: 'Vajen van den Bosch', year: 2016, source: 'Vaiana', group: false, age: 5, spotify: '0r1Z1EJr7Gdb6eVGs0Z87G' },
  { number: 24, emoji: '🍄', title: 'Kabouterdans', artist: 'Kabouter Plop', year: 1998, group: false, age: 3, spotify: '4UxMdVVoR68ZS2iCR7bJf0' },
  { number: 25, emoji: '🌍', title: 'Waka Waka', artist: 'Shakira & Freshlyground', year: 2010, source: 'WK-lied 2010', group: true, age: 8, language: 'en', spotify: '6bNB5gxFX6Q87DbQWb8OWZ' },
  { number: 26, emoji: '💃', title: 'Baila bailalaa', artist: 'Kinderen voor Kinderen', year: 2025, group: true, age: 5, spotify: '3giTSv6iUSgwRxS7Op9Liv' },
  { number: 27, emoji: '🏰', title: 'Voor het eerst na al die jaren', artist: 'Anna en Elsa', year: 2013, source: 'Frozen', group: true, age: 5, spotify: '0JbfsYStkbxqVk2pAWv8nj' },
  { number: 28, emoji: '🦆', title: 'Alle eendjes zwemmen in het water', artist: 'Juf Roos', year: 2020, group: false, age: 3, spotify: '39hotUnu7wiXfLTFNNVXzU' },
  { number: 29, emoji: '🛥️', title: 'Ik heb een toeter op m\'n waterscooter', artist: 'Gebroeders Ko', year: 2002, group: true, age: 5, spotify: '6BVSCAeRhpIerGXHWUYcUZ' },
  { number: 30, emoji: '⚔️', title: 'How It\'s Done', artist: 'HUNTR/X', year: 2025, source: 'KPop Demon Hunters', group: true, age: 8, language: 'en', spotify: '3RXUgPNIbUgFxsDWuBQEt6' },
  { number: 31, emoji: '🎶', title: 'Daba die daba daa', artist: 'Kinderen voor Kinderen', year: 2024, group: true, age: 5, spotify: '1a7sr4v7f7tAig5fl68Vir' },
  { number: 32, emoji: '🐶', title: 'PAW Patrol', artist: 'PAW Patrol', year: 2013, source: 'tv-serie', group: true, age: 3, spotify: '1Gr4F2LTt1B7XlcQPqqVVU' },
  { number: 33, emoji: '🦁', title: 'Hakuna Matata', artist: 'Timon, Pumbaa en Simba', year: 1994, source: 'De Leeuwenkoning', group: true, age: 5, spotify: '3dpPtlmic1qsOkH349NDC1' },
  { number: 34, emoji: '🏊', title: 'Zwembad', artist: 'JOB', year: 2025, group: false, age: 8, spotify: '53O23HLLeqM8zRf78BTSgq' },
  { number: 35, emoji: '🚌', title: 'De wielen van de bus', artist: 'Juf Roos', year: 2015, group: false, age: 3, spotify: '3d0gjo1BeZM9tumlOOgHNo' },
  { number: 36, emoji: '😄', title: 'Happy', artist: 'Pharrell Williams', year: 2013, source: 'Verschrikkelijke Ikke 2', group: false, age: 5, language: 'en', spotify: '60nZcImufyMA1MKQY3dcCH' },
  { number: 37, emoji: '😜', title: 'Lekker eigenwijs', artist: 'Kinderen voor Kinderen', year: 2024, group: true, age: 5, spotify: '4rvCmVW04xgYTrQL6owidL' },
  { number: 38, emoji: '🍂', title: 'Een onbekend oord', artist: 'Elsa en AURORA', year: 2019, source: 'Frozen 2', group: true, age: 8, spotify: '59a4YDcQtZJW6Y6JQq2Ubh' },
  { number: 39, emoji: '👏', title: 'Klap eens in je handjes', artist: 'Minidisco', year: 2006, group: true, age: 3, spotify: '16oCJxwn03nvMmSPZIqHK5' },
  { number: 40, emoji: '👈👉', title: 'Links rechts', artist: 'Snollebollekes', year: 2015, group: false, age: 5, spotify: '5EcPtaqxmPvgLcB5gRPF2j' },
  { number: 41, emoji: '🔮', title: 'Geen woord over Bruno', artist: 'Familie Madrigal', year: 2021, source: 'Encanto', group: true, age: 8, spotify: '384BqKWr7EwyNnfRw1TlNL' },
  { number: 42, emoji: '💙', title: '\'t Smurfenlied', artist: 'Vader Abraham', year: 1977, source: 'De Smurfen', group: false, age: 5, spotify: '5RqxyOVuigRQSQcdOqCiJd' },
  { number: 43, emoji: '🎂', title: 'Lang zal ze leven', artist: 'K3', year: 2005, group: true, age: 3, spotify: '6qiIxTTqoybpa1Z58On5Qg' },
  { number: 44, emoji: '🕺', title: 'Can\'t Stop the Feeling!', artist: 'Justin Timberlake', year: 2016, source: 'Trolls', group: false, age: 8, language: 'en', spotify: '6JV2JOEocMgcZxYSZelKcc' },
  { number: 45, emoji: '🛶', title: 'Hoor ik daar een Chee Hoo?', artist: 'René van Kooten', year: 2024, source: 'Vaiana 2', group: false, age: 5, spotify: '75of1FdvLy1ZW22yWCo3WR' },
  { number: 46, emoji: '😊', title: 'Als je blij bent', artist: 'Juf Roos', year: 2018, group: false, age: 3, spotify: '2MpP2CYjp4UICsuTLokWY9' },
  { number: 47, emoji: '🦀', title: 'Diep in de zee', artist: 'Freddy Gumbs (Sebastiaan)', year: 1989, source: 'De kleine zeemeermin', group: false, age: 5, spotify: '35MkkHw3cwsopx66xdVLGT' },
  { number: 48, emoji: '🏠', title: 'Mag ik dan bij jou', artist: 'Claudia de Breij', year: 2011, group: false, age: 8, spotify: '6jXoII9HpQpBvs4mxA7EGT' },
  { number: 49, emoji: '🌙', title: 'In de maneschijn', artist: 'Juf Roos', year: 2015, group: false, age: 3, spotify: '686CeHyFm4tnwJnaaFps6m' },
  { number: 50, emoji: '💦', title: 'Waterval', artist: 'K3', year: 2021, group: true, age: 3, spotify: '6Y3VGa2XlHkuJnSRCuyCIr' },
];

// Language group for the filters: 'nl' for Dutch songs, 'en' for English (and the odd other language).
function cardLanguage(card) {
  return card.language && card.language !== 'nl' ? 'en' : 'nl';
}
