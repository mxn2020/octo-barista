export type Tone = "ok" | "spill" | "over" | "start";

let ctx: AudioContext | null = null;
let muted = localStorage.getItem("octo-barista-mute") === "1";

export function isMuted(): boolean {
  return muted;
}

export function toggleMute(): void {
  muted = !muted;
  localStorage.setItem("octo-barista-mute", muted ? "1" : "0");
}

export function suspendAudio(): void {
  if (ctx && ctx.state === "running") {
    void ctx.suspend();
  }
}

export function unlockAudio(): void {
  const once = (): void => {
    warmup();
    window.removeEventListener("pointerdown", once);
    window.removeEventListener("keydown", once);
  };
  window.addEventListener("pointerdown", once);
  window.addEventListener("keydown", once);
}

export function blip(kind: Tone): void {
  const audio = warmup();
  if (muted || !audio) {
    return;
  }
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.connect(gain);
  gain.connect(audio.destination);
  const now = audio.currentTime;
  tune(osc, kind, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.07, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
  osc.start(now);
  osc.stop(now + 0.24);
}

function tune(osc: OscillatorNode, kind: Tone, now: number): void {
  if (kind === "ok" || kind === "start") {
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(780, now + 0.08);
    return;
  }
  osc.type = kind === "spill" ? "triangle" : "sawtooth";
  const start = kind === "spill" ? 180 : 320;
  const end = kind === "spill" ? 70 : 90;
  osc.frequency.setValueAtTime(start, now);
  osc.frequency.exponentialRampToValueAtTime(end, now + 0.2);
}

function warmup(): AudioContext | null {
  const Ctx = window.AudioContext;
  if (!Ctx) {
    return null;
  }
  if (!ctx) {
    ctx = new Ctx();
  }
  if (ctx.state === "suspended") {
    void ctx.resume();
  }
  return ctx;
}
