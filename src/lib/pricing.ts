import { ENTRY_FEE } from "./config";
import type { Court, Equipment, EquipmentItem } from "./types";

/** equipment rental, per item: per hour, or once per booking for per-session items (spec §15, v6.05) */
export const itemFee = (it: EquipmentItem, qty: number, hours: number) => it.rate * qty * (it.unit === "session" ? 1 : hours);
export const unitLabel = (it: Pick<EquipmentItem, "unit">) => (it.unit === "session" ? "per session" : "per hour");

/** entry fee: per player, once per booking however many hours it is (spec §15, v7.53) */
export const entryFeeFor = (players: number) => ENTRY_FEE * players;

/** court fee + entry fee + equipment rental */
export function priceBooking(court: Court, hours: number, players: number, equipment: Equipment, items: EquipmentItem[]) {
  const courtFee = court.rate * hours;
  const entryFee = entryFeeFor(players);
  let equipmentFee = 0;
  for (const [id, qty] of Object.entries(equipment)) {
    const it = items.find((i) => i.id === id);
    if (it && qty > 0) equipmentFee += itemFee(it, qty, hours);
  }
  return { courtFee, entryFee, equipmentFee, total: courtFee + entryFee + equipmentFee };
}

export function equipmentText(eq: Equipment, items: EquipmentItem[]): string {
  const parts = Object.entries(eq).filter(([, q]) => q > 0).map(([id, q]) => `${q} × ${items.find((i) => i.id === id)?.name ?? id}`);
  return parts.length ? parts.join(", ") : "None";
}
