export const SAVE_VERSION = 1;

export interface DrinkDef {
  key: number;
  size: string;
  topping: string;
  color: string;
  ink: string;
}

export interface BalanceDef {
  lives: number;
  maxOrders: number;
  startTtl: number;
  minTtl: number;
  ttlShrink: number;
  spawnStart: number;
  spawnMin: number;
  spawnShrink: number;
}

export interface TextDef {
  title: string;
  hint: string;
  spill: string;
  over: string;
  again: string;
  score: string;
  best: string;
  retry: string;
}

export interface Order {
  id: number;
  drinkId: number;
  ttl: number;
  maxTtl: number;
}

export type Phase = "play" | "over";

export type Cue = "ok" | "spill" | "over";

export interface RunState {
  phase: Phase;
  score: number;
  lives: number;
  best: number;
  orders: Order[];
  spawnIn: number;
  nextId: number;
  spill: number;
  glow: number;
  armPulse: number[];
  armLock: number[];
}

export interface SaveBlob {
  version: number;
  best: number;
}
