// Headless auto-play: npm run sim. Bots serve tickets with a reaction delay and a mistake rate, for up to 90 s, and report the star spread. Not part of the build.
import { balance } from "../src/game/config";
import { begin, createRun, pour, tick } from "../src/game/orders";
import { starsFor } from "../src/game/stars";

let seed = 21;
Math.random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

/** react: seconds from a ticket appearing to the tap; slip: chance to tap a wrong button; jitter: random extra delay. */
function play(react: number, slip: number, jitter: number, secs: number): { score: number; alive: boolean } {
  const st = createRun(0);
  begin(st);
  const seen = new Map<number, number>();
  const dt = 1 / 30;
  for (let t = 0; t < secs && st.phase === "play"; t += dt) {
    for (const o of st.orders) if (!seen.has(o.id)) seen.set(o.id, t + react + Math.random() * jitter);
    for (const o of [...st.orders]) {
      const at = seen.get(o.id) ?? 1e9;
      if (t >= at && st.orders.includes(o)) {
        const key = Math.random() < slip ? 1 + Math.floor(Math.random() * 4) : o.drinkId;
        pour(st, key);
        seen.set(o.id, t + 0.35);
      }
    }
    for (let k = 0; k < 4; k += 1) st.armLock[k] = 0;
    tick(st, dt);
  }
  return { score: st.score, alive: st.phase === "play" };
}

console.log(`first tickets get ${balance.firstTtl}s; stars at ${balance.stars.join(" / ")}`);
for (const [name, react, slip, jitter] of [["sharp", 0.8, 0.02, 0.6], ["average", 1.4, 0.08, 1.2], ["slow", 2.4, 0.15, 2], ["asleep", 99, 0, 0]] as const) {
  const rs = Array.from({ length: 150 }, () => play(react, slip, jitter, 90));
  const avg = rs.reduce((a, r) => a + r.score, 0) / rs.length;
  const pct = (n: number): string => `${Math.round((rs.filter((r) => starsFor(r.score) >= n).length / rs.length) * 100)}%`;
  console.log(`${name.padEnd(8)} avg served ${avg.toFixed(1)}  alive at 90 s ${Math.round((rs.filter((r) => r.alive).length / rs.length) * 100)}%  1+ stars ${pct(1)}  2+ ${pct(2)}  3 ${pct(3)}`);
}
