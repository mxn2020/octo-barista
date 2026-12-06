import { balance } from "./config";

export function starsFor(score: number): number {
  return balance.stars.filter((need) => score >= need).length;
}
