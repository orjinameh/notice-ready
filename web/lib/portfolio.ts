import type { Verified } from "./types";

export interface PremisesConflict {
  premises: string;
  leases: string[];
  deadlines: string[];
}

/**
 * Cross-lease check: the same premises leased twice with different renewal
 * deadlines. This only exists at portfolio scale, where every lease was seen
 * in the same pass.
 */
export function duplicatePremises(verified: Verified[]): PremisesConflict[] {
  const deadlines = new Map<string, string>();
  for (const item of verified) {
    if (item.itemId.endsWith("/renewal")) {
      deadlines.set(item.itemId.slice(0, -"/renewal".length), item.value);
    }
  }

  const groups = new Map<string, Array<{ lease: string; deadline: string; premises: string }>>();
  for (const item of verified) {
    if (!item.itemId.endsWith("/premises")) continue;
    const lease = item.itemId.slice(0, -"/premises".length);
    const key = item.value.trim().toLowerCase();
    const group = groups.get(key) ?? [];
    group.push({ lease, deadline: deadlines.get(lease) ?? "", premises: item.value });
    groups.set(key, group);
  }

  const conflicts: PremisesConflict[] = [];
  for (const group of groups.values()) {
    if (group.length < 2) continue;
    const distinct = new Set(group.map((entry) => entry.deadline));
    if (distinct.size < 2) continue;
    conflicts.push({
      premises: group[0].premises,
      leases: group.map((entry) => entry.lease),
      deadlines: group.map((entry) => entry.deadline),
    });
  }
  return conflicts;
}
