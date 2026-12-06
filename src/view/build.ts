import Phaser from "phaser";
import { balance, drinks, texts } from "../game/config";
import { ARM_RECTS, centerOf, FONT, GAME_H, GAME_W, TICKET_X, TICKET_Y } from "./layout";
import { token, tokenColor } from "./tokens";
import { buildStart, type StartCard } from "./startCard";

export interface TicketNode {
  size: Phaser.GameObjects.Text;
  topping: Phaser.GameObjects.Text;
  time: Phaser.GameObjects.Text;
  badge: Phaser.GameObjects.Text;
}

export interface ArmNode {
  key: number;
  zone: Phaser.GameObjects.Zone;
  label: Phaser.GameObjects.Text;
}

export interface CafeNodes {
  gfx: Phaser.GameObjects.Graphics;
  score: Phaser.GameObjects.Text;
  lives: Phaser.GameObjects.Text;
  best: Phaser.GameObjects.Text;
  tickets: TicketNode[];
  arms: ArmNode[];
  spill: Phaser.GameObjects.Text;
  overlay: Phaser.GameObjects.Container;
  overBody: Phaser.GameObjects.Text;
  againZone: Phaser.GameObjects.Zone;
  start: StartCard;
  hint: Phaser.GameObjects.Text;
  mute: Phaser.GameObjects.Text;
  muteZone: Phaser.GameObjects.Zone;
  stars: Phaser.GameObjects.Text;
}

export function buildCafe(scene: Phaser.Scene): CafeNodes {
  const gfx = scene.add.graphics();
  gfx.setDepth(0);
  const ink = "#fff3df";
  const muted = "#e6c9b0";
  const danger = "#ff7a8c";
  const cardInk = token("--brand-text", "#121a2b");
  const onPrimary = token("--brand-on-primary", "#ffffff");
  addText(scene, 16, 10, 24, ink, texts.title);
  const score = addText(scene, 16, 42, 18, ink, "");
  const lives = addText(scene, GAME_W - 16, 40, 22, danger, "");
  lives.setOrigin(1, 0);
  const best = addText(scene, GAME_W - 16, 72, 16, muted, "");
  best.setOrigin(1, 0);
  const hint = addText(scene, 16, 72, 14, muted, texts.hint);
  const tickets = buildTickets(scene, cardInk);
  const mute = addText(scene, GAME_W - 14, 8, 22, ink, "");
  mute.setOrigin(1, 0);
  const muteZone = scene.add.zone(GAME_W - 28, 22, 52, 44);
  muteZone.setDepth(9);
  muteZone.setInteractive({ useHandCursor: true });
  const arms = buildArms(scene);
  const spill = addText(scene, GAME_W / 2, 470, 40, danger, texts.spill);
  spill.setOrigin(0.5);
  spill.setDepth(4);
  spill.setVisible(false);
  const overlay = scene.add.container(0, 0);
  overlay.setDepth(5);
  const overBody = buildOverlay(scene, overlay, onPrimary, cardInk);
  const againZone = scene.add.zone(GAME_W / 2, 470, 240, 68);
  againZone.setDepth(6);
  const start = buildStart(scene);
  const stars = addText(scene, GAME_W / 2, 336, 30, "#e7a900", "");
  stars.setOrigin(0.5);
  stars.setDepth(6);
  overlay.add(stars);
  return {
    gfx,
    score,
    lives,
    best,
    tickets,
    arms,
    spill,
    overlay,
    overBody,
    againZone,
    start,
    hint,
    mute,
    muteZone,
    stars,
  };
}

function buildTickets(scene: Phaser.Scene, ink: string): TicketNode[] {
  const tickets: TicketNode[] = [];
  for (let i = 0; i < balance.maxOrders; i += 1) {
    const x = (TICKET_X[i] ?? 14) + 40;
    const size = addText(scene, x, TICKET_Y + 18, 16, ink, "");
    const topping = addText(scene, x, TICKET_Y + 42, 16, ink, "");
    const time = addText(scene, x, TICKET_Y + 68, 16, ink, "");
    size.setVisible(false);
    topping.setVisible(false);
    time.setVisible(false);
    const badge = addText(scene, x + 76, TICKET_Y + 10, 20, ink, "");
    badge.setVisible(false);
    tickets.push({ size, topping, time, badge });
  }
  return tickets;
}

function buildArms(scene: Phaser.Scene): ArmNode[] {
  const arms: ArmNode[] = [];
  for (let i = 0; i < drinks.length; i += 1) {
    const drink = drinks[i];
    const rect = ARM_RECTS[i];
    if (!drink || !rect) {
      continue;
    }
    const at = centerOf(rect);
    const zone = scene.add.zone(at.x, at.y, rect.w, rect.h);
    zone.setInteractive({ useHandCursor: true });
    zone.setDepth(3);
    const label = addText(scene, at.x, at.y, 20, drink.ink, armLabel(drink.key, drink.size, drink.topping));
    label.setOrigin(0.5);
    arms.push({ key: drink.key, zone, label });
  }
  return arms;
}

function armLabel(key: number, size: string, topping: string): string {
  return `${key}  ${size}\n${topping}`;
}

function buildOverlay(
  scene: Phaser.Scene,
  overlay: Phaser.GameObjects.Container,
  onPrimary: string,
  ink: string,
): Phaser.GameObjects.Text {
  const surface = tokenColor("--brand-surface", 0xffffff);
  const border = tokenColor("--brand-border", 0xdde1ea);
  const primary = tokenColor("--brand-primary", 0x003eb5);
  const dim = scene.add.rectangle(GAME_W / 2, GAME_H / 2, GAME_W, GAME_H, 0x140c0a, 0.78);
  const card = scene.add.rectangle(GAME_W / 2, 380, 320, 280, surface, 1);
  card.setStrokeStyle(4, border);
  const overTitle = addText(scene, GAME_W / 2, 292, 28, ink, texts.over);
  overTitle.setOrigin(0.5);
  const overBody = addText(scene, GAME_W / 2, 388, 20, ink, "");
  overBody.setOrigin(0.5);
  const againBg = scene.add.rectangle(GAME_W / 2, 470, 240, 68, primary, 1);
  const again = addText(scene, GAME_W / 2, 470, 22, onPrimary, texts.again);
  again.setOrigin(0.5);
  overlay.add([dim, card, overTitle, overBody, againBg, again]);
  overlay.setVisible(false);
  return overBody;
}

function addText(
  scene: Phaser.Scene,
  x: number,
  y: number,
  size: number,
  color: string,
  content: string,
): Phaser.GameObjects.Text {
  const node = scene.add.text(x, y, content, {
    fontFamily: FONT,
    fontSize: `${size}px`,
    color,
    align: "center",
    fontStyle: "bold",
  });
  node.setResolution(2);
  node.setDepth(3);
  return node;
}
