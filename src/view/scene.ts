import Phaser from "phaser";
import { blip } from "../audio/tones";
import { createRun, tick } from "../game/orders";
import { loadSave, saveBest } from "../game/save";
import type { Cue, RunState } from "../game/types";
import { buildCafe, type CafeNodes } from "./build";
import { bindPointers } from "./input";
import { bindKeys, readKeys, type KeyBoard } from "./keys";
import { paintCafe } from "./paint";

export class CafeScene extends Phaser.Scene {
  private run!: RunState;
  private nodes!: CafeNodes;
  private keys!: KeyBoard;

  constructor() {
    super("cafe");
  }

  create(): void {
    const saved = loadSave();
    this.run = createRun(saved.best);
    this.nodes = buildCafe(this);
    this.keys = bindKeys(this);
    bindPointers(this, this.nodes, () => this.run, cue);
    window.addEventListener("pagehide", () => {
      saveBest(this.run.best);
    });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        saveBest(this.run.best);
      }
    });
  }

  update(time: number, delta: number): void {
    const dt = Math.min(0.05, delta / 1000);
    play(readKeys(this.keys, this.run));
    play(tick(this.run, dt));
    paintCafe(this.nodes, this.run, time);
  }
}

function cue(kind: Cue): void {
  blip(kind);
}

function play(cues: Cue[]): void {
  for (const kind of cues) {
    blip(kind);
  }
}
