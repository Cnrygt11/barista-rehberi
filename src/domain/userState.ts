import { getItem } from "../content/items";

export type Inventory = { ids: string[]; updatedAt: number };
export type ShoppingItem = { itemId: string; checked: boolean };
export type ShoppingList = { items: ShoppingItem[]; updatedAt: number };
export type UserState = { inventory: Inventory; shoppingList: ShoppingList };

export const EMPTY_USER_STATE: UserState = {
  inventory: { ids: [], updatedAt: 0 },
  shoppingList: { items: [], updatedAt: 0 },
};

const VERSION = 1;

export function serializeUserState(state: UserState): string {
  return JSON.stringify({ v: VERSION, inventory: state.inventory, shoppingList: state.shoppingList });
}

/** Sözlükte olan ve temel olmayan öğe id'si. */
function isStorableId(id: unknown): id is string {
  if (typeof id !== "string") return false;
  const item = getItem(id);
  return item !== undefined && item.basic !== true;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const timestamp = (value: unknown) => (typeof value === "number" && Number.isFinite(value) ? value : 0);

/**
 * kv-store'daki kaydı okur. Tanınmayan biçimde boş durum döner; geçersiz ya da
 * tekrar eden satırlar atılır, geri kalanı korunur.
 */
export function parseStoredUserState(raw: string | null): UserState {
  let data: unknown;
  try {
    data = raw === null ? null : JSON.parse(raw);
  } catch {
    return EMPTY_USER_STATE;
  }
  if (!isRecord(data) || data.v !== VERSION) return EMPTY_USER_STATE;
  const { inventory, shoppingList } = data;
  if (!isRecord(inventory) || !Array.isArray(inventory.ids)) return EMPTY_USER_STATE;
  if (!isRecord(shoppingList) || !Array.isArray(shoppingList.items)) return EMPTY_USER_STATE;

  const ids = [...new Set(inventory.ids.filter(isStorableId))];
  const seen = new Set<string>();
  const items: ShoppingItem[] = [];
  for (const row of shoppingList.items) {
    if (!isRecord(row) || !isStorableId(row.itemId) || typeof row.checked !== "boolean") continue;
    if (seen.has(row.itemId)) continue;
    seen.add(row.itemId);
    items.push({ itemId: row.itemId, checked: row.checked });
  }
  return {
    inventory: { ids, updatedAt: timestamp(inventory.updatedAt) },
    shoppingList: { items, updatedAt: timestamp(shoppingList.updatedAt) },
  };
}
