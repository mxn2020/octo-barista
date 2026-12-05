import Phaser from "phaser";
import { nullAds } from "./ads/nullAds";
import { unlockAudio } from "./audio/tones";
import { localPlatform } from "./platform/localPlatform";
import { GAME_H, GAME_W } from "./view/layout";
import { CafeScene } from "./view/scene";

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

void ads.showMidgame("boot").then((result) => {
  if (result === "shown" && platform.name !== "local") {
    game.scene.pause("cafe");
  }
});
