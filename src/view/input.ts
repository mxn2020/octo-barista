import { begin, pour, resetRun } from "../game/orders";
import type { Cue, RunState } from "../game/types";
import type { CafeNodes } from "./build";

export function bindPointers(
  scene: Phaser.Scene,
  nodes: CafeNodes,
  getRun: () => RunState,
  onCue: (cue: Cue) => void,
): void {
  scene.input.topOnly = true;
  scene.input.addPointer(3);
  scene.input.mouse?.disableContextMenu();
  for (const arm of nodes.arms) {
    arm.zone.on("pointerdown", () => {
      const cue = pour(getRun(), arm.key);
      if (cue) {
        onCue(cue);
      }
    });
  }
  nodes.start.zone.on("pointerdown", () => {
    const run = getRun();
    if (run.phase === "ready") {
      begin(run);
      onCue("start");
    }
  });
  nodes.againZone.on("pointerdown", () => {
    const run = getRun();
    if (run.phase !== "over") {
      return;
    }
    resetRun(run);
  });
}
