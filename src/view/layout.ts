export const GAME_W = 420;
export const GAME_H = 760;
export const FONT = "Arial, Helvetica, sans-serif";
export const TICKET_Y = 108;
export const TICKET_W = 124;
export const TICKET_H = 108;
export const TICKET_X = [14, 148, 282];

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export const ARM_RECTS: Rect[] = [
  { x: 14, y: 560, w: 191, h: 86 },
  { x: 215, y: 560, w: 191, h: 86 },
  { x: 14, y: 656, w: 191, h: 86 },
  { x: 215, y: 656, w: 191, h: 86 },
];

export function centerOf(rect: Rect): { x: number; y: number } {
  return {
    x: rect.x + rect.w / 2,
    y: rect.y + rect.h / 2,
  };
}
