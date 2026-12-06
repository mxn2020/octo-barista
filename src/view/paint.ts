import { isMuted } from "../audio/tones";
import { balance, drinkByKey, texts } from "../game/config";
import { starsFor } from "../game/stars";
import type { Order, RunState } from "../game/types";
import type { CafeNodes, TicketNode } from "./build";
import { drawWorld } from "./draw";
import { TICKET_X, TICKET_Y } from "./layout";

export function paintCafe(nodes: CafeNodes, state: RunState, time: number): void {
  drawWorld(nodes.gfx, state, time);
  nodes.score.setText(`${texts.score} ${state.score}`);
  nodes.best.setText(`${texts.best} ${state.best}`);
  nodes.lives.setText(hearts(state.lives, balance.lives));
  paintTickets(nodes, state);
  paintArms(nodes, state);
  paintSpill(nodes, state);
  paintOver(nodes, state);
  paintStart(nodes, state);
  nodes.hint.setVisible(state.phase === "play" && state.playTime * 1000 < balance.hintMs);
  nodes.mute.setText(isMuted() ? "\u{1F507}" : "\u{1F50A}");
}

function paintStart(nodes: CafeNodes, state: RunState): void {
  const show = state.phase === "ready";
  nodes.start.box.setVisible(show);
  const live = nodes.start.zone.input !== null && nodes.start.zone.input.enabled;
  if (show && !live) {
    nodes.start.zone.setInteractive({ useHandCursor: true });
  }
  if (!show && live) {
    nodes.start.zone.disableInteractive();
  }
}

function paintTickets(nodes: CafeNodes, state: RunState): void {
  for (let i = 0; i < nodes.tickets.length; i += 1) {
    const ticket = nodes.tickets[i];
    const order = state.orders[i];
    if (!ticket) {
      continue;
    }
    if (!order) {
      hideTicket(ticket);
      continue;
    }
    showTicket(ticket, order, TICKET_X[i] ?? 14);
  }
}

function hideTicket(ticket: TicketNode): void {
  ticket.size.setVisible(false);
  ticket.topping.setVisible(false);
  ticket.time.setVisible(false);
  ticket.badge.setVisible(false);
}

function showTicket(ticket: TicketNode, order: Order, x: number): void {
  const drink = drinkByKey(order.drinkId);
  const ratio = Math.max(0, order.ttl / order.maxTtl);
  ticket.size.setVisible(true);
  ticket.topping.setVisible(true);
  ticket.time.setVisible(true);
  ticket.badge.setVisible(true);
  ticket.badge.setText(`#${order.drinkId}`);
  ticket.badge.setColor(drink ? drink.color : "#000000");
  ticket.badge.setStroke("#241812", 4);
  ticket.badge.setPosition(x + 8, TICKET_Y + 58);
  ticket.size.setPosition(x + 40, TICKET_Y + 18);
  ticket.topping.setPosition(x + 40, TICKET_Y + 42);
  ticket.time.setPosition(x + 40, TICKET_Y + 68);
  ticket.size.setText(drink ? drink.size : "?");
  ticket.topping.setText(drink ? drink.topping : "?");
  ticket.time.setText(`${Math.ceil(order.ttl)}s`);
  ticket.time.setColor(heatCss(ratio));
}

function paintArms(nodes: CafeNodes, state: RunState): void {
  for (const arm of nodes.arms) {
    const pulse = state.armPulse[arm.key - 1] ?? 0;
    arm.label.setScale(1 + pulse * 0.06);
  }
}

function paintSpill(nodes: CafeNodes, state: RunState): void {
  const show = state.spill > 0 && state.phase === "play";
  nodes.spill.setVisible(show);
  if (!show) {
    return;
  }
  nodes.spill.setAlpha(Math.min(1, state.spill / 0.4));
}

function paintOver(nodes: CafeNodes, state: RunState): void {
  const show = state.phase === "over";
  nodes.overlay.setVisible(show);
  if (show) {
    const stars = starsFor(state.score);
    nodes.stars.setText("\u2605".repeat(stars) + "\u2606".repeat(balance.stars.length - stars));
    nodes.overBody.setText(`${texts.score} ${state.score}  \u00b7  ${texts.best} ${state.best}\n${texts.retry}`);
  }
  const live = nodes.againZone.input !== null;
  if (show && !live) {
    nodes.againZone.setInteractive({ useHandCursor: true });
  }
  if (!show && live) {
    nodes.againZone.disableInteractive();
  }
}

function hearts(lives: number, max: number): string {
  let text = "";
  for (let i = 0; i < max; i += 1) {
    text += i < lives ? "♥" : "♡";
  }
  return text;
}

function heatCss(ratio: number): string {
  if (ratio < 0.34) {
    return "#b61537";
  }
  if (ratio < 0.67) {
    return "#73630a";
  }
  return "#15803d";
}
