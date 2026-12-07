// Saisonplan-Daten. Hier ändern, wenn sich Termine verschieben – sonst nichts anfassen nötig.
// Der Spielplan wird zusätzlich automatisch aus dem Leijonat-Tulospalvelu abgeglichen (Supabase-Funktion sync-leijonat-stats).
window.PLAN = {
  asOf: '07.12.2026',
  player: {
    name: 'Lucas Fritz', number: 72, position: 'Torhüter', catches: 'L',
    club: 'Lukko', league: 'U18 SM-sarja · U20 SM-sarja',
    homeVenue: 'Rauma', clubLogo: 'LUK'
  },
  range: { start: '2026-09-01', end: '2027-08-31' },
  // Teams, in denen Lucas spielt (Kürzel im Spielplan, Spalte 6)
  cats: { U18: 'Lukko U18', U20: 'Lukko U20', AUT: 'Österreich U20' },
  leagueCats: ['U18', 'U20'],          // kommen automatisch aus dem Leijonat-Spielplan; alle anderen bleiben beim Abgleich erhalten
  focusCats: ['AUT'],                  // bei zwei Spielen am selben Tag zuerst anzeigen
  reports: { AUT: 'https://www.iihf.com/tournaments/2027/2027-iihf-wm20-ia/games/' },
  report: 'https://tulospalvelu.leijonat.fi/game?season=2027&lang=fi&gameid=',
  schedule: 'https://tulospalvelu.leijonat.fi/team/?season=2027&lang=fi',

  // Standard-Phasen. Lucas/Coach können sie im Kalender unter „Planung anpassen“ ändern.
  phases: [
    { key: 'saison', from: '2026-09-01', to: '2027-04-15' },
    { key: 'urlaub', from: '2027-04-16', to: '2027-04-30' },
    { key: 'sommer', from: '2027-05-01', to: '2027-07-31' },
    { key: 'trans',  from: '2027-08-01', to: '2027-08-31', label: 'Eis-Vorbereitung' }
  ],
  // Kürzel: [Name, Stadt, Badge-Text]. Logo-Datei: logos/<KÜRZEL>.png
  teams: {
    HIFK: ['HIFK', 'Helsinki', 'HIFK'], JOK: ['Jokerit', 'Helsinki', 'JOK'], JUK: ['Jukurit', 'Mikkeli', 'JUK'],
    KALPA: ['KalPa', 'Kuopio', 'KAL'], KAR: ['Kärpät', 'Oulu', 'KÄR'], PEL: ['Pelicans', 'Lahti', 'PEL'],
    ASS: ['Ässät', 'Pori', 'ÄSS'], TAP: ['Tappara', 'Tampere', 'TAP'], ROKI: ['RoKi', 'Rovaniemi', 'ROK'],
    KESP: ['K-Espoo', 'Espoo', 'K-E'], TPS: ['TPS', 'Turku', 'TPS'], SAI: ['SaiPa', 'Lappeenranta', 'SAI'],
    ILV: ['Ilves', 'Tampere', 'ILV'], HPK: ['HPK', 'Hämeenlinna', 'HPK'], KOO: ['KooKoo', 'Kouvola', 'KOO'],
    JYP: ['JYP', 'Jyväskylä', 'JYP'], SPO: ['Sport', 'Vaasa', 'SPO'],
    // Nationalteams (U20-WM Division IA, Budapest, 06.–12.12.2026)
    UKR: ['Ukraine', 'Budapest', 'UKR'], DEN: ['Dänemark', 'Budapest', 'DEN'], SLO: ['Slowenien', 'Budapest', 'SLO'],
    KAZ: ['Kasachstan', 'Budapest', 'KAZ'], HUN: ['Ungarn', 'Budapest', 'HUN']
  },

  // [Datum, Uhrzeit, H/A, Gegner-Kürzel, Name (nur bei X), Team U18/U20, Leijonat-Spiel-ID, Halle]
  // Lukko-Spiele: vergangene nur mit Lucas im Spielbericht, künftige alle Spiele beider Teams (kommen automatisch).
  // Nationalteam (AUT) und eigene Spiele (X) werden hier gepflegt und bleiben beim Liga-Abgleich erhalten.
  games: [
    // U20-WM Division IA in Budapest (Vasas Icecenter). Zeiten in finnischer Zeit (Budapest = 1 h früher).
    // Gegner für 11./12.12. stehen nach der Vorrunde fest: dann Kürzel und Uhrzeit nachtragen.
    ["2026-12-06", "13:30", "A", "UKR", "", "AUT", "1-ukr-aut", "Budapest · Vasas Icecenter"],
    ["2026-12-07", "17:00", "A", "DEN", "", "AUT", "5-den-aut", "Budapest · Vasas Icecenter"],
    ["2026-12-09", "13:30", "H", "SLO", "", "AUT", "7-aut-slo", "Budapest · Vasas Icecenter"],
    ["2026-12-11", "", "H", "X", "Gegner offen (HF/Platzierung)", "AUT", null, "Budapest · Vasas Icecenter"],
    ["2026-12-12", "", "H", "X", "Gegner offen (Finale/Platzierung)", "AUT", null, "Budapest · Vasas Icecenter"],
    ["2026-09-04", "18:00", "H", "HIFK", "", "U20", 2710136, "Rauma"],
    ["2026-09-05", "17:30", "A", "JOK", "", "U20", 2710293, "Pirkkola"],
    ["2026-09-06", "14:00", "A", "TAP", "", "U18", 2708548, "Hakametsä"],
    ["2026-09-11", "18:00", "A", "JUK", "", "U20", 2710151, "Mikkeli"],
    ["2026-09-12", "16:00", "A", "KALPA", "", "U20", 2710158, "Niirala"],
    ["2026-09-13", "12:45", "A", "KAR", "", "U18", 2708626, "Raksila"],
    ["2026-09-19", "14:00", "H", "KAR", "", "U20", 2710170, "Rauma"],
    ["2026-09-20", "14:00", "H", "PEL", "", "U18", 2708567, "Rauma hh"],
    ["2026-09-25", "18:30", "A", "ASS", "", "U18", 2708566, "Patajunnuareena"],
    ["2026-09-26", "12:30", "H", "HIFK", "", "U18", 2708529, "Rauma"],
    ["2026-09-27", "16:00", "A", "TAP", "", "U20", 2710187, "Hakametsä"],
    ["2026-10-02", "17:00", "A", "KAR", "", "U20", 2710198, "Raksila"],
    ["2026-10-03", "12:40", "A", "ROKI", "", "U20", 2710202, "Lappi Areena"],
    ["2026-10-09", "18:00", "H", "ROKI", "", "U20", 2710212, "Rauma"],
    ["2026-10-10", "16:00", "A", "ILV", "", "U20", 2710217, "Hakametsä"],
    ["2026-10-11", "14:00", "H", "SAI", "", "U18", 2708542, "Rauma hh"],
    ["2026-10-16", "18:30", "H", "TAP", "", "U18", 2708614, "Rauma hh"],
    ["2026-10-17", "17:30", "A", "KESP", "", "U18", 2708535, "Matinkylä I"],
    ["2026-10-23", "18:30", "H", "TPS", "", "U18", 2708618, "Rauma hh"],
    ["2026-10-24", "14:00", "H", "KESP", "", "U18", 2708601, "Rauma hh"],
    ["2026-10-31", "16:00", "A", "JOK", "", "U18", 2708574, "Arena 2"],
    ["2026-11-01", "16:20", "A", "HIFK", "", "U18", 2708595, "Töölö 2"],
    ["2026-11-11", "18:30", "A", "HPK", "", "U20", 2710280, "Hämeenlinna"],
    ["2026-11-20", "14:30", "H", "TAP", "", "U20", 2710303, "Rauma"],
    ["2026-11-21", "12:45", "H", "ASS", "", "U20", 2710312, "Rauma"],
    ["2026-11-22", "14:00", "H", "KAR", "", "U18", 2708560, "Rauma hh"],
    ["2026-11-27", "19:10", "A", "KESP", "", "U20", 2710328, "Tapiola 2"],
    ["2026-11-28", "14:00", "H", "ASS", "", "U18", 2763641, "Rauma hh"],
    ["2026-12-04", "17:00", "A", "SAI", "", "U20", 2710343, "Lappeenranta"],
    ["2026-12-05", "12:00", "A", "KOO", "", "U20", 2710346, "Kouvola"],
    ["2026-12-05", "14:00", "H", "KESP", "", "U18", 2763648, "Rauma hh"],
    ["2026-12-06", "14:00", "H", "JOK", "", "U18", 2763652, "Rauma hh"],
    ["2026-12-09", "18:30", "A", "TPS", "", "U20", 2710351, "Turku"],
    ["2026-12-12", "14:00", "H", "KESP", "", "U20", 2710363, "Rauma"],
    ["2026-12-18", "18:00", "H", "ILV", "", "U20", 2710375, "Rauma"],
    ["2026-12-19", "12:00", "A", "ASS", "", "U20", 2710381, "Pori"],
    ["2026-12-19", "13:15", "A", "KALPA", "", "U18", 2763657, "Niirala"],
    ["2026-12-20", "", "A", "KAR", "", "U18", 2763663, "Raksila 2"],
    ["2027-01-02", "12:00", "A", "JYP", "", "U18", 2763666, "JKL kh"],
    ["2027-01-02", "15:00", "A", "SPO", "", "U20", 2710391, "Vaasa"],
    ["2027-01-08", "18:00", "H", "JOK", "", "U20", 2710400, "Rauma"],
    ["2027-01-09", "14:00", "H", "ILV", "", "U18", 2763680, "Rauma hh"],
    ["2027-01-09", "14:00", "H", "KALPA", "", "U20", 2710407, "Rauma"],
    ["2027-01-15", "18:00", "H", "ASS", "", "U20", 2710415, "Rauma"],
    ["2027-01-16", "13:20", "A", "TPS", "", "U18", 2763687, "Artukainen 1"],
    ["2027-01-17", "14:00", "H", "JYP", "", "U18", 2763692, "Rauma hh"],
    ["2027-01-22", "18:00", "A", "HIFK", "", "U20", 2710432, "Töölö 2"],
    ["2027-01-23", "12:30", "H", "HPK", "", "U20", 2710439, "Rauma"],
    ["2027-01-23", "17:30", "A", "KESP", "", "U18", 2763694, "Matinkylä I"],
    ["2027-01-24", "14:00", "H", "KOO", "", "U18", 2763700, "Rauma hh"],
    ["2027-01-27", "17:00", "A", "JYP", "", "U20", 2710442, "JKL kh"],
    ["2027-01-29", "18:00", "H", "SPO", "", "U20", 2710449, "Rauma"],
    ["2027-01-30", "", "A", "HIFK", "", "U18", 2763706, "Töölö 2"],
    ["2027-01-31", "14:00", "H", "PEL", "", "U18", 2763710, "Rauma hh"],
    ["2027-02-05", "18:30", "A", "ILV", "", "U20", 2710460, "Hakametsä"],
    ["2027-02-06", "14:00", "H", "JUK", "", "U20", 2710473, "Rauma"],
    ["2027-02-07", "16:00", "A", "ASS", "", "U18", 2763720, "Patajunnuareena"],
    ["2027-02-17", "19:00", "A", "PEL", "", "U20", 2710476, "Lahti"],
    ["2027-02-19", "18:00", "H", "TPS", "", "U20", 2710485, "Rauma"],
    ["2027-02-20", "14:00", "H", "KAR", "", "U18", 2763726, "Rauma hh"],
    ["2027-02-21", "16:00", "A", "ILV", "", "U18", 2763730, "Hakametsä"],
    ["2027-02-24", "18:00", "H", "TAP", "", "U20", 2710497, "Rauma"],
    ["2027-02-26", "18:00", "H", "SAI", "", "U20", 2710502, "Rauma"],
    ["2027-02-26", "19:50", "H", "HIFK", "", "U18", 2763735, "Vierumäki 2"],
    ["2027-02-27", "15:00", "A", "PEL", "", "U18", 2763740, "Vierumäki"],
    ["2027-02-28", "10:50", "A", "KOO", "", "U18", 2763747, "Vierumäki 2"],
    ["2027-03-03", "18:00", "H", "HPK", "", "U20", 2710511, "Rauma"],
    ["2027-03-05", "18:30", "H", "TPS", "", "U18", 2763750, "Rauma hh"],
    ["2027-03-05", "18:30", "A", "TPS", "", "U20", 2710519, "Turku"],
    ["2027-03-06", "", "A", "JOK", "", "U18", 2763751, "Arena 2"],
    ["2027-03-13", "14:00", "H", "KALPA", "", "U18", 2763762, "Rauma hh"]
  ]
};
