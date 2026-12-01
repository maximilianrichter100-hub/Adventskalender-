// Zentrale Einstellungen – hier kannst du alles Wichtige anpassen.

export const config = {
  recipientName: 'Angelina',
  senderName: 'Maximilian',
  address: '700 Hunt Lane',

  // Texte auf dem Brief beim Start
  introTitle: 'Ich vermiss dich.',
  introTitleAccent: '24 Türchen, dann bin ich da ♥',

  // Eigene Fotos (in public/media/photos/ ablegen). Fehlt eine Datei, wird nichts angezeigt.
  // storyPhotos: ein Polaroid pro Seite im Intro (Reihenfolge: Markt, Baum, Eislaufen, Post, Flug)
  storyPhotos: ['', './media/photos/markt.jpg', './media/photos/backen.jpg', '', '', './media/photos/wir.jpg'],
  finalPhoto: './media/photos/wir.jpg',

  // Countdown-Ziel: dein Flug in die USA (lokale Uhrzeit auf ihrem Handy)
  reunionDate: '2026-12-25T12:00:00',

  // Türchen gehen um Mitternacht in DIESER Zeitzone auf (egal wo das Handy steht)
  timeZone: 'America/New_York',

  // Kalenderjahr des Adventskalenders
  year: 2026,

  // Lege die MP3s unter public/media/music/ ab und passe die Titel an.
  musicTracks: [
    { src: './media/music/song1.mp3', title: 'All I Want for Christmas Is You' },
    { src: './media/music/song2.mp3', title: 'Last Christmas' },
    { src: './media/music/song3.mp3', title: 'Merry Christmas Everyone' },
  ],

  // Ein Spruch pro Tag (Index 0 = 1. Dezember)
  dailyMessages: [
    'Der Dezember gehört heute ganz allein dir.',
    'Egal wie weit weg – du bist mein Lieblingsgedanke.',
    'Ein Ozean zwischen uns, aber null Abstand im Herzen.',
    'Heute schon gelächelt? Ich denk an dich und tu’s gerade.',
    'Du machst sogar Winter warm.',
    'Nikolaus hat angerufen: Du warst sehr brav. Fast.',
    'Jeder Tag bringt mich ein Stück näher zu dir.',
    'Du bist mein schönstes Geschenk – ganz ohne Schleife.',
    'Heißer Kakao, Kuscheldecke und du: perfekte Kombi.',
    'Halbzeit bis zur Hälfte – ich zähl jede Stunde.',
    'Du bist der Stern über meinem Nordpol.',
    'Zwölf Tage Vorfreude und sie wird nur größer.',
    'Wenn ich an dich denke, schneit es Glück.',
    'Zwei Wochen Advent und du bist immer noch mein Highlight.',
    'Ich vermisse dich in allen Zeitzonen.',
    'Nur noch ein paar Mal schlafen, dann wird’s gemütlich.',
    'Du bist mein Zuhause, egal auf welchem Kontinent.',
    'Mein Koffer kann es auch kaum erwarten.',
    'Plätzchen schmecken nur halb so gut ohne dich.',
    'Fünf Tage noch – ich zähl schon die Minuten.',
    'Bald gibt’s Umarmungen statt Videocalls.',
    'Der Flieger wird schon warmgelaufen.',
    'Morgen ist Heiligabend – und bald bin ich bei dir.',
    'Frohe Weihnachten, Angelina. Ich liebe dich. ❤',
  ],
}

export default config
