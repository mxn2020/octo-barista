import { SAVE_VERSION } from "./types";
import type { SaveBlob } from "./types";

const KEY = "octo-barista";

export function loadSave(): SaveBlob {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) {
      return blank();
    }
    const data = JSON.parse(raw) as Partial<SaveBlob>;
    if (data.version !== SAVE_VERSION) {
      return blank();
    }
    if (typeof data.best !== "number" || !Number.isFinite(data.best)) {
      return blank();
    }
    return { version: SAVE_VERSION, best: Math.max(0, Math.floor(data.best)) };
  } catch {
    return blank();
  }
}

export function saveBest(best: number): void {
  const blob: SaveBlob = {
    version: SAVE_VERSION,
    best: Math.max(0, Math.floor(best)),
  };
  try {
    localStorage.setItem(KEY, JSON.stringify(blob));
  } catch {
    return;
  }
}

function blank(): SaveBlob {
  return { version: SAVE_VERSION, best: 0 };
}
