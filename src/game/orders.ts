import { balance, drinks } from "./config";
import { saveBest } from "./save";
import type { Cue, RunState } from "./types";

const SPILL_TIME = 0.6;
const LOCK_TIME = 0.16;

export function createRun(best: number): RunState {
  return fresh(best);
}

export function begin(state: RunState): void {
  if (state.phase !== "ready") {
    return;
  }
  state.phase = "play";
  spawn(state);
}

export function resetRun(state: RunState): void {
  const next = createRun(state.best);
  Object.assign(state, next);
  begin(state);
}

export function tick(state: RunState, dt: number): Cue[] {
  decay(state, dt);
  if (state.phase !== "play") {
    return [];
  }
  const cues: Cue[] = [];
  state.playTime += dt;
  state.spawnIn -= dt;
  if (state.spawnIn <= 0) {
    spawn(state);
    state.spawnIn = gapFor(state.score);
  }
  expire(state, dt, cues);
  return cues;
}

export function pour(state: RunState, drinkId: number): Cue | null {
  if (state.phase !== "play") {
    return null;
  }
  if (!markArm(state, drinkId)) {
    return null;
  }
  const index = urgentIndex(state, drinkId);
  if (index < 0) {
    return hurt(state);
  }
  state.orders.splice(index, 1);
  state.score += 1;
  state.glow = 0.35;
  if (state.score > state.best) {
    state.best = state.score;
    saveBest(state.best);
  }
  return "ok";
}

function fresh(best: number): RunState {
  return {
    phase: "ready",
    playTime: 0,
    score: 0,
    lives: balance.lives,
    best,
    orders: [],
    spawnIn: gapFor(0),
    nextId: 1,
    spill: 0,
    glow: 0,
    armPulse: [0, 0, 0, 0],
    armLock: [0, 0, 0, 0],
  };
}

function spawn(state: RunState): void {
  if (state.orders.length >= balance.maxOrders) {
    return;
  }
  const drink = drinks[Math.floor(Math.random() * drinks.length)];
  if (!drink) {
    return;
  }
  const ttl = state.score < balance.firstCount ? balance.firstTtl : ttlFor(state.score);
  state.orders.push({
    id: state.nextId,
    drinkId: drink.key,
    ttl,
    maxTtl: ttl,
  });
  state.nextId += 1;
}

function expire(state: RunState, dt: number, cues: Cue[]): void {
  let index = 0;
  while (index < state.orders.length) {
    const order = state.orders[index];
    if (!order) {
      index += 1;
      continue;
    }
    order.ttl -= dt;
    if (order.ttl > 0) {
      index += 1;
      continue;
    }
    state.orders.splice(index, 1);
    cues.push(hurt(state));
    if (state.phase === "over") {
      return;
    }
  }
}

function hurt(state: RunState): Cue {
  state.lives -= 1;
  state.spill = SPILL_TIME;
  if (state.lives > 0) {
    return "spill";
  }
  state.lives = 0;
  state.phase = "over";
  saveBest(state.best);
  return "over";
}

function markArm(state: RunState, drinkId: number): boolean {
  const slot = drinkId - 1;
  if (slot < 0 || slot >= state.armLock.length) {
    return false;
  }
  if ((state.armLock[slot] ?? 0) > 0) {
    return false;
  }
  state.armLock[slot] = LOCK_TIME;
  state.armPulse[slot] = 1;
  return true;
}

function urgentIndex(state: RunState, drinkId: number): number {
  let best = -1;
  let bestTtl = Number.POSITIVE_INFINITY;
  for (let i = 0; i < state.orders.length; i += 1) {
    const order = state.orders[i];
    if (!order || order.drinkId !== drinkId) {
      continue;
    }
    if (order.ttl < bestTtl) {
      best = i;
      bestTtl = order.ttl;
    }
  }
  return best;
}

function decay(state: RunState, dt: number): void {
  state.spill = Math.max(0, state.spill - dt);
  state.glow = Math.max(0, state.glow - dt);
  for (let i = 0; i < state.armPulse.length; i += 1) {
    const pulse = state.armPulse[i] ?? 0;
    const lock = state.armLock[i] ?? 0;
    state.armPulse[i] = Math.max(0, pulse - dt * 2.4);
    state.armLock[i] = Math.max(0, lock - dt);
  }
}

function ttlFor(score: number): number {
  return Math.max(balance.minTtl, balance.startTtl - score * balance.ttlShrink);
}

function gapFor(score: number): number {
  return Math.max(balance.spawnMin, balance.spawnStart - score * balance.spawnShrink);
}
