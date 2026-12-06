import Phaser from "phaser";
import { drinks } from "../game/config";
import { begin, pour, resetRun } from "../game/orders";
import type { Cue, RunState } from "../game/types";

export interface KeyBoard {
  arms: Phaser.Input.Keyboard.Key[];
  pads: Phaser.Input.Keyboard.Key[];
  restart: Phaser.Input.Keyboard.Key | null;
  enter: Phaser.Input.Keyboard.Key | null;
  space: Phaser.Input.Keyboard.Key | null;
}

export function bindKeys(scene: Phaser.Scene): KeyBoard {
  const keyboard = scene.input.keyboard;
  if (!keyboard) {
    return { arms: [], pads: [], restart: null, enter: null, space: null };
  }
  return {
    arms: [
      keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ONE),
      keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.TWO),
      keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.THREE),
      keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.FOUR),
    ],
    pads: [
      keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.NUMPAD_ONE),
      keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.NUMPAD_TWO),
      keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.NUMPAD_THREE),
      keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.NUMPAD_FOUR),
    ],
    restart: keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.R),
    enter: keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER),
    space: keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
  };
}

export function readKeys(board: KeyBoard, state: RunState): Cue[] {
  const cues: Cue[] = [];
  if (state.phase === "ready") {
    if (down(board.enter) || down(board.space)) {
      begin(state);
      cues.push("start");
    }
    return cues;
  }
  if (state.phase === "over") {
    if (down(board.restart) || down(board.enter)) {
      resetRun(state);
    }
    return cues;
  }
  for (let i = 0; i < board.arms.length; i += 1) {
    if (!down(board.arms[i]) && !down(board.pads[i])) {
      continue;
    }
    const drink = drinks.find((item) => item.key === i + 1);
    if (!drink) {
      continue;
    }
    const cue = pour(state, drink.key);
    if (cue) {
      cues.push(cue);
    }
  }
  return cues;
}

function down(key: Phaser.Input.Keyboard.Key | undefined | null): boolean {
  if (!key) {
    return false;
  }
  return Phaser.Input.Keyboard.JustDown(key);
}
