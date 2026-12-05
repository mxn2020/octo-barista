import balanceJson from "../../config/balance.json";
import drinksJson from "../../config/drinks.json";
import textsJson from "../../config/texts_en.json";
import type { BalanceDef, DrinkDef, TextDef } from "./types";

export const balance = balanceJson as BalanceDef;
export const drinks = drinksJson as DrinkDef[];
export const texts = textsJson as TextDef;

export function drinkByKey(key: number): DrinkDef | null {
  for (const drink of drinks) {
    if (drink.key === key) {
      return drink;
    }
  }
  return null;
}

export function hexColor(value: string): number {
  const parsed = Number.parseInt(value.replace("#", ""), 16);
  if (Number.isNaN(parsed)) {
    return 0xffffff;
  }
  return parsed;
}
