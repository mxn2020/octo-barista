import Phaser from "phaser";
import shell from "@geenius/shell";
import { blip, suspendAudio, toggleMute } from "../audio/tones";
import { starsFor } from "../game/stars";
import { track } from "../platform/analytics";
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
  paused = false;
  private last = "ready";

  constructor() {
    super("cafe");
  }

  create(): void {
    const saved = loadSave();
    this.run = createRun(saved.best);
    this.nodes = buildCafe(this);
    this.keys = bindKeys(this);
    bindPointers(this, this.nodes, () => this.run, cue);
    this.nodes.muteZone.on("pointerdown", () => toggleMute());
    this.input.keyboard?.addKey(Phaser.Input.Keyboard.KeyCodes.M).on("down", () => toggleMute());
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
    const dt = this.paused ? 0 : Math.min(0.05, delta / 1000);
    if (!this.paused) {
      play(readKeys(this.keys, this.run));
    }
    play(tick(this.run, dt));
    paintCafe(this.nodes, this.run, time);
    this.report();
  }

  setPaused(on: boolean): void {
    this.paused = on;
    if (on) {
      suspendAudio();
    }
  }

  private report(): void {
    const phase = this.run.phase;
    if (phase === this.last) {
      return;
    }
    const was = this.last;
    this.last = phase;
    if (phase === "play") {
      shell.gameplay.start();
      track("level_start", { level: 1, again: was === "over" });
    }
    if (phase === "over") {
      shell.gameplay.stop();
      const stars = starsFor(this.run.score);
      track(stars > 0 ? "level_complete" : "level_fail", { level: 1, score: this.run.score, stars });
      track("best_score", { value: this.run.best });
    }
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
