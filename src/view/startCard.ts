import Phaser from "phaser";
import { texts } from "../game/config";
import { FONT, GAME_H, GAME_W } from "./layout";

export interface StartCard {
  box: Phaser.GameObjects.Container;
  zone: Phaser.GameObjects.Zone;
}

/** The how-to card shown before the first order; nothing ticks until it is dismissed. */
export function buildStart(scene: Phaser.Scene): StartCard {
  const box = scene.add.container(0, 0);
  box.setDepth(7);
  const dim = scene.add.rectangle(GAME_W / 2, GAME_H / 2, GAME_W, GAME_H, 0x140c0a, 0.82);
  const card = scene.add.rectangle(GAME_W / 2, 360, 360, 400, 0xfffaf0, 1);
  card.setStrokeStyle(4, 0xdde1ea);
  const head = line(scene, 360 - 160, 44, texts.startTitle, 28, "#241812", GAME_W);
  head.setOrigin(0.5, 0);
  head.setPosition(GAME_W / 2, 176);
  const steps = [texts.step1, texts.step2, texts.step3].map((text, i) => {
    const node = line(scene, 52, 232 + i * 82, `${i + 1}. ${text}`, 16, "#241812", 316);
    node.setOrigin(0, 0);
    return node;
  });
  const btnBg = scene.add.rectangle(GAME_W / 2, 520, 300, 64, 0x3fbf86, 1);
  const btn = line(scene, GAME_W / 2, 520, texts.start, 22, "#121a2b", 300);
  btn.setOrigin(0.5);
  box.add([dim, card, head, ...steps, btnBg, btn]);
  const zone = scene.add.zone(GAME_W / 2, GAME_H / 2, GAME_W, GAME_H);
  zone.setDepth(8);
  zone.setInteractive({ useHandCursor: true });
  return { box, zone };
}

function line(scene: Phaser.Scene, x: number, y: number, text: string, size: number, color: string, wrap: number): Phaser.GameObjects.Text {
  const node = scene.add.text(x, y, text, { fontFamily: FONT, fontSize: `${size}px`, color, fontStyle: "bold", wordWrap: { width: wrap } });
  node.setResolution(2);
  return node;
}
