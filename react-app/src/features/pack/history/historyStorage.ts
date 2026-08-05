// Usage: Safely serializes public pack-history records to tab-scoped browser session storage.
import type { PackHistoryEntry } from "../types";

export const PACK_HISTORY_STORAGE_KEY = "pack-cracker:pack-history:v1";

export type SessionStorageLike = Pick<Storage, "getItem" | "setItem">;

/** Returns browser sessionStorage when it is accessible in the current environment. */
export function getSessionStorage(): SessionStorageLike | null {
  try {
    return typeof window === "undefined" ? null : window.sessionStorage;
  } catch {
    return null;
  }
}

/** Loads valid version-one history and treats missing or malformed data as empty. */
export function loadPackHistory(
  storage: SessionStorageLike | null,
): PackHistoryEntry[] {
  if (!storage) {
    return [];
  }

  try {
    const storedValue = storage.getItem(PACK_HISTORY_STORAGE_KEY);

    if (!storedValue) {
      return [];
    }

    const parsed: unknown = JSON.parse(storedValue);
    return Array.isArray(parsed) && parsed.every(isPackHistoryEntry) ? parsed : [];
  } catch {
    return [];
  }
}

/** Persists history and reports failure without discarding React's in-memory copy. */
export function savePackHistory(
  storage: SessionStorageLike | null,
  history: readonly PackHistoryEntry[],
): boolean {
  if (!storage) {
    return false;
  }

  try {
    storage.setItem(PACK_HISTORY_STORAGE_KEY, JSON.stringify(history));
    return true;
  } catch {
    return false;
  }
}

function isPackHistoryEntry(value: unknown): value is PackHistoryEntry {
  if (!isRecord(value)) {
    return false;
  }

  return (
    isString(value.id) &&
    Number.isInteger(value.sequence) &&
    isString(value.setCode) &&
    isString(value.setName) &&
    isString(value.productId) &&
    isString(value.generatedAt) &&
    Array.isArray(value.cards) &&
    value.cards.length === 14 &&
    value.cards.every(isGeneratedPackCard)
  );
}

function isGeneratedPackCard(value: unknown): boolean {
  if (!isRecord(value)) {
    return false;
  }

  return (
    isString(value.instanceId) &&
    isString(value.printingId) &&
    isString(value.name) &&
    isString(value.setCode) &&
    isString(value.collectorNumber) &&
    ["common", "uncommon", "rare", "mythic"].includes(String(value.rarity)) &&
    isString(value.imageUrl) &&
    isString(value.slotId) &&
    ["nonfoil", "traditional-foil"].includes(String(value.finish)) &&
    isString(value.treatment) &&
    Number.isInteger(value.position)
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isString(value: unknown): value is string {
  return typeof value === "string" && value.length > 0;
}
