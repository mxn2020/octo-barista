import { drinks, hexColor } from "../game/config";
import type { RunState } from "../game/types";
import { ARM_RECTS, centerOf, GAME_H, GAME_W, TICKET_H, TICKET_W, TICKET_X, TICKET_Y } from "./layout";

export function drawWorld(gfx: Phaser.GameObjects.Graphics, state: RunState, time: number): void {
  gfx.clear();
  drawWall(gfx);
  drawCounter(gfx);
  const bob = Math.sin(time / 320) * 5;
  drawLimbs(gfx, state, 424 + bob);
  drawOctopus(gfx, time, bob);
  drawTickets(gfx, state);
  drawButtons(gfx, state);
  drawWash(gfx, state);
}

function drawWall(gfx: Phaser.GameObjects.Graphics): void {
  gfx.fillStyle(0x2a1a16, 1);
  gfx.fillRect(0, 0, GAME_W, GAME_H);
  gfx.fillStyle(0x3c261e, 1);
  gfx.fillRect(0, 0, GAME_W, 102);
  gfx.fillStyle(0x5a3a30, 1);
  gfx.fillRect(0, 102, GAME_W, 6);
}

function drawCounter(gfx: Phaser.GameObjects.Graphics): void {
  gfx.fillStyle(0x4a2c22, 1);
  gfx.fillRect(0, 508, GAME_W, GAME_H - 508);
  gfx.fillStyle(0x6b3f32, 1);
  gfx.fillRect(0, 508, GAME_W, 18);
  gfx.fillStyle(0x2e1a14, 1);
  gfx.fillRect(0, 526, GAME_W, 4);
  gfx.fillStyle(0x3a241c, 0.45);
  gfx.fillCircle(72, 548, 10);
  gfx.fillCircle(352, 576, 14);
}

function drawLimbs(gfx: Phaser.GameObjects.Graphics, state: RunState, bodyY: number): void {
  const elbows = [
    { x: 118, y: 500 },
    { x: 302, y: 500 },
    { x: 92, y: 552 },
    { x: 328, y: 552 },
  ];
  for (let i = 0; i < ARM_RECTS.length; i += 1) {
    const drink = drinks[i];
    const rect = ARM_RECTS[i];
    const elbow = elbows[i];
    if (!drink || !rect || !elbow) {
      continue;
    }
    const end = centerOf(rect);
    const pulse = state.armPulse[drink.key - 1] ?? 0;
    gfx.lineStyle(15 + pulse * 10, hexColor(drink.color), 1);
    gfx.beginPath();
    gfx.moveTo(210, bodyY);
    gfx.lineTo(elbow.x, elbow.y);
    gfx.lineTo(end.x, end.y);
    gfx.strokePath();
    gfx.fillStyle(0xf3c1d8, 1);
    gfx.fillCircle(elbow.x, elbow.y, 7);
  }
}

function drawOctopus(gfx: Phaser.GameObjects.Graphics, time: number, bob: number): void {
  const bodyY = 424 + bob;
  const headY = 338 + bob;
  gfx.fillStyle(0x7b4ea8, 1);
  gfx.fillEllipse(210, bodyY, 168, 128);
  gfx.fillCircle(210, headY, 58);
  gfx.fillStyle(0xfff8ee, 1);
  gfx.fillRoundedRect(180, bodyY + 6, 60, 50, 10);
  gfx.fillTriangle(184, headY - 50, 210, headY - 84, 236, headY - 50);
  gfx.fillRect(176, headY - 52, 68, 12);
  const look = Math.sin(time / 480) * 3;
  const blink = Math.sin(time / 420) > 0.96;
  drawEye(gfx, 190 + look, headY + 4, blink);
  drawEye(gfx, 230 + look, headY + 4, blink);
  gfx.lineStyle(4, 0x3b2150, 1);
  gfx.beginPath();
  gfx.arc(210, headY + 22, 16, 0.25, Math.PI - 0.25, false);
  gfx.strokePath();
}

function drawEye(gfx: Phaser.GameObjects.Graphics, x: number, y: number, blink: boolean): void {
  if (blink) {
    gfx.lineStyle(4, 0x241812, 1);
    gfx.beginPath();
    gfx.moveTo(x - 12, y);
    gfx.lineTo(x + 12, y);
    gfx.strokePath();
    return;
  }
  gfx.fillStyle(0xfff8ee, 1);
  gfx.fillCircle(x, y, 14);
  gfx.fillStyle(0x241812, 1);
  gfx.fillCircle(x + 2, y + 2, 6);
}

function drawTickets(gfx: Phaser.GameObjects.Graphics, state: RunState): void {
  for (let i = 0; i < state.orders.length; i += 1) {
    const order = state.orders[i];
    const x = TICKET_X[i];
    if (!order || x === undefined) {
      continue;
    }
    const drink = drinks.find((item) => item.key === order.drinkId);
    const color = drink ? hexColor(drink.color) : 0xffffff;
    const ratio = Math.max(0, order.ttl / order.maxTtl);
    gfx.fillStyle(0x000000, 0.14);
    gfx.fillRoundedRect(x + 3, TICKET_Y + 4, TICKET_W, TICKET_H, 14);
    gfx.fillStyle(0xfff7e8, 1);
    gfx.fillRoundedRect(x, TICKET_Y, TICKET_W, TICKET_H, 14);
    gfx.fillStyle(color, 1);
    gfx.fillRoundedRect(x + 12, TICKET_Y + 22, 22, 30, 4);
    gfx.fillRect(x + 10, TICKET_Y + 18, 26, 7);
    gfx.fillStyle(0xe6d3b4, 1);
    gfx.fillRoundedRect(x + 12, TICKET_Y + 90, 100, 8, 4);
    gfx.fillStyle(heat(ratio), 1);
    gfx.fillRoundedRect(x + 12, TICKET_Y + 90, Math.max(8, 100 * ratio), 8, 4);
  }
}

function drawButtons(gfx: Phaser.GameObjects.Graphics, state: RunState): void {
  for (let i = 0; i < ARM_RECTS.length; i += 1) {
    const drink = drinks[i];
    const rect = ARM_RECTS[i];
    if (!drink || !rect) {
      continue;
    }
    const pulse = state.armPulse[drink.key - 1] ?? 0;
    gfx.fillStyle(hexColor(drink.color), 1);
    gfx.fillRoundedRect(rect.x, rect.y, rect.w, rect.h, 16);
    gfx.lineStyle(4, 0xffffff, 0.25 + pulse * 0.75);
    gfx.strokeRoundedRect(rect.x, rect.y, rect.w, rect.h, 16);
  }
}

function drawWash(gfx: Phaser.GameObjects.Graphics, state: RunState): void {
  if (state.glow > 0) {
    gfx.fillStyle(0x3fbf86, 0.16 * Math.min(1, state.glow / 0.35));
    gfx.fillRect(0, 0, GAME_W, GAME_H);
  }
  if (state.spill > 0) {
    gfx.fillStyle(0xb61537, 0.2 * Math.min(1, state.spill / 0.6));
    gfx.fillRect(0, 0, GAME_W, GAME_H);
  }
}

function heat(ratio: number): number {
  if (ratio < 0.34) {
    return 0xb61537;
  }
  if (ratio < 0.67) {
    return 0x73630a;
  }
  return 0x15803d;
}
