// Versteckte Überraschungen: antippbare Details und 10 Herzen zum Sammeln.
// Koordinaten im Szenen-System (400 × 760). Texte frei änderbar.

export const HOTSPOTS = {
  home: [
    { x: 148, y: 96, w: 104, h: 56, text: 'Extra für dich verpackt 🎀', fx: 'hearts' },
    { x: 110, y: 246, w: 180, h: 50, text: 'Dein Name sieht hier einfach am schönsten aus ✨', fx: 'stars' },
    { x: 312, y: 228, w: 72, h: 66, text: '700 Hunt Lane – da wohnt mein Lieblingsmensch 🏡', fx: 'hearts' },
    { x: 178, y: 488, w: 44, h: 46, text: 'Ein Kranz für die schönste Tür der Welt', fx: 'stars' },
  ],
  newyork: [
    { x: 172, y: 220, w: 56, h: 60, text: 'Wünsch dir was beim Stern ⭐', fx: 'stars' },
    { x: 184, y: 22, w: 32, h: 34, text: 'Ganz oben auf 30 Rock blinkt’s nur für dich', fx: 'stars' },
    { x: 340, y: 270, w: 50, h: 50, text: 'Selbst der Wassertank hat dich vermisst 💧', fx: 'hearts' },
    { x: 60, y: 696, w: 280, h: 46, text: 'Bald drehen wir hier zusammen unsere Runden ⛸️', fx: 'hearts' },
    { x: 34, y: 586, w: 44, h: 54, text: 'Klopf, klopf – wer wohnt denn hier? 🚪', fx: 'stars' },
  ],
}

export const HIDDEN_HEARTS = [
  { id: 'h1', world: 'home', x: 40, y: 116 },
  { id: 'h2', world: 'home', x: 356, y: 176 },
  { id: 'h3', world: 'home', x: 230, y: 514 },
  { id: 'h4', world: 'home', x: 300, y: 702 },
  { id: 'h5', world: 'home', x: 92, y: 296 },
  { id: 'h6', world: 'newyork', x: 18, y: 300 },
  { id: 'h7', world: 'newyork', x: 362, y: 238 },
  { id: 'h8', world: 'newyork', x: 262, y: 528 },
  { id: 'h9', world: 'newyork', x: 126, y: 656 },
  { id: 'h10', world: 'newyork', x: 372, y: 604 },
]

export const HEARTS_DONE_MESSAGE = 'Alle 10 Herzen gefunden! Das letzte bekommst du persönlich am 25.12. ❤'
