// Türchen-Positionen je Welt im Koordinatensystem der Szenen (viewBox 400 × 760).
// shape: rect | arch | round   kind: shutters | single | gift
export const VIEW_W = 400
export const VIEW_H = 760

export const SLOTS = {
  home: [
    { x: 174, y: 170, w: 52, h: 52, shape: 'round', kind: 'shutters' },
    { x: 88, y: 322, w: 54, h: 60, shape: 'arch', kind: 'shutters' },
    { x: 173, y: 322, w: 54, h: 60, shape: 'rect', kind: 'shutters' },
    { x: 258, y: 322, w: 54, h: 60, shape: 'arch', kind: 'shutters' },
    { x: 88, y: 402, w: 54, h: 58, shape: 'rect', kind: 'shutters' },
    { x: 173, y: 402, w: 54, h: 58, shape: 'arch', kind: 'shutters' },
    { x: 258, y: 402, w: 54, h: 58, shape: 'rect', kind: 'shutters' },
    { x: 88, y: 482, w: 54, h: 58, shape: 'rect', kind: 'shutters' },
    { x: 258, y: 482, w: 54, h: 58, shape: 'rect', kind: 'shutters' },
    { x: 176, y: 548, w: 48, h: 98, shape: 'arch', kind: 'single' },
    { x: 88, y: 566, w: 54, h: 58, shape: 'rect', kind: 'shutters' },
    { x: 258, y: 566, w: 54, h: 58, shape: 'rect', kind: 'shutters' },
  ],
  newyork: [
    { x: 22, y: 404, w: 38, h: 46, shape: 'arch', kind: 'shutters' },
    { x: 70, y: 404, w: 38, h: 46, shape: 'arch', kind: 'shutters' },
    { x: 22, y: 470, w: 38, h: 44, shape: 'rect', kind: 'shutters' },
    { x: 70, y: 470, w: 38, h: 44, shape: 'rect', kind: 'shutters' },
    { x: 162, y: 140, w: 32, h: 42, shape: 'arch', kind: 'shutters' },
    { x: 206, y: 140, w: 32, h: 42, shape: 'arch', kind: 'shutters' },
    { x: 178, y: 424, w: 44, h: 44, shape: 'round', kind: 'shutters' },
    { x: 112, y: 572, w: 50, h: 44, shape: 'rect', kind: 'gift' },
    { x: 175, y: 588, w: 50, h: 38, shape: 'rect', kind: 'gift' },
    { x: 238, y: 572, w: 50, h: 44, shape: 'rect', kind: 'gift' },
    { x: 294, y: 424, w: 38, h: 46, shape: 'rect', kind: 'shutters' },
    { x: 344, y: 424, w: 38, h: 46, shape: 'rect', kind: 'shutters' },
  ],
}

export const WORLDS = [
  { id: 'home', title: 'Angelinas Haus' },
  { id: 'newyork', title: 'New York' },
]
