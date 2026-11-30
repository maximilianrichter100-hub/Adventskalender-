// Türchen-Positionen je Welt im Koordinatensystem der Szenen (viewBox 400 × 760).
// shape: rect | arch | round   kind: shutters | single | gift
export const VIEW_W = 400
export const VIEW_H = 760
export const GROUND_Y = 640

export const SLOTS = {
  home: [
    { x: 174, y: 172, w: 52, h: 52, shape: 'round', kind: 'shutters' },
    { x: 100, y: 322, w: 70, h: 82, shape: 'arch', kind: 'shutters' },
    { x: 230, y: 322, w: 70, h: 82, shape: 'rect', kind: 'shutters' },
    { x: 100, y: 438, w: 70, h: 80, shape: 'rect', kind: 'shutters' },
    { x: 230, y: 438, w: 70, h: 80, shape: 'arch', kind: 'shutters' },
    { x: 100, y: 552, w: 70, h: 72, shape: 'rect', kind: 'shutters' },
    { x: 230, y: 552, w: 70, h: 72, shape: 'rect', kind: 'shutters' },
    { x: 176, y: 540, w: 48, h: 104, shape: 'arch', kind: 'single' },
  ],
  rockefeller: [
    { x: 161, y: 124, w: 32, h: 44, shape: 'arch', kind: 'shutters' },
    { x: 207, y: 124, w: 32, h: 44, shape: 'arch', kind: 'shutters' },
    { x: 161, y: 192, w: 32, h: 44, shape: 'rect', kind: 'shutters' },
    { x: 207, y: 192, w: 32, h: 44, shape: 'rect', kind: 'shutters' },
    { x: 177, y: 432, w: 46, h: 46, shape: 'round', kind: 'shutters' },
    { x: 92, y: 566, w: 56, h: 48, shape: 'rect', kind: 'gift' },
    { x: 172, y: 584, w: 56, h: 40, shape: 'rect', kind: 'gift' },
    { x: 252, y: 566, w: 56, h: 48, shape: 'rect', kind: 'gift' },
  ],
  newyork: [
    { x: 28, y: 378, w: 42, h: 50, shape: 'arch', kind: 'shutters' },
    { x: 84, y: 378, w: 42, h: 50, shape: 'arch', kind: 'shutters' },
    { x: 28, y: 452, w: 42, h: 50, shape: 'rect', kind: 'shutters' },
    { x: 162, y: 404, w: 40, h: 50, shape: 'rect', kind: 'shutters' },
    { x: 210, y: 404, w: 40, h: 50, shape: 'rect', kind: 'shutters' },
    { x: 284, y: 428, w: 38, h: 46, shape: 'rect', kind: 'shutters' },
    { x: 336, y: 428, w: 38, h: 46, shape: 'rect', kind: 'shutters' },
    { x: 306, y: 508, w: 46, h: 54, shape: 'arch', kind: 'shutters' },
  ],
}

export const WORLDS = [
  { id: 'home', title: 'Angelinas Haus' },
  { id: 'rockefeller', title: 'Rockefeller Center' },
  { id: 'newyork', title: 'Little New York' },
]
