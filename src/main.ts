import Phaser from "phaser";
import shell from "@geenius/shell";
import { initAnalytics } from "./platform/analytics";
import { nullAds } from "./ads/nullAds";
import { unlockAudio } from "./audio/tones";
import { localPlatform } from "./platform/localPlatform";
import { GAME_H, GAME_W } from "./view/layout";
import { CafeScene } from "./view/scene";

shell.init({ gameId: "octo-barista", version: "0.2.0" });
initAnalytics("0.2.0");
const ads = nullAds();
const platform = localPlatform();

unlockAudio();

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: "game",
  backgroundColor: "#2a1a16",
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: GAME_W,
    height: GAME_H,
  },
  input: {
    keyboard: true,
    mouse: true,
    touch: true,
    activePointers: 4,
  },
  scene: [CafeScene],
});

const setPause = (on: boolean): void => {
  const scene = game.scene.getScene("cafe");
  if (scene instanceof CafeScene) {
    scene.setPaused(on);
  }
};
window.addEventListener("blur", () => setPause(true));
window.addEventListener("focus", () => setPause(false));
document.addEventListener("visibilitychange", () => setPause(document.hidden));
shell.onPause(() => setPause(true));
shell.onResume(() => setPause(false));
shell.loading.done();
if (new URLSearchParams(location.search).has("debug")) Object.assign(window, { obGame: game });

void ads.showMidgame("boot").then((result) => {
  if (result === "shown" && platform.name !== "local") {
    game.scene.pause("cafe");
  }
});
