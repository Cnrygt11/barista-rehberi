import { getItem } from "../content/items";
import { getRecipe } from "../content/recipes";

export type Inventory = { ids: string[]; updatedAt: number };
export type ShoppingItem = { itemId: string; checked: boolean };
export type ShoppingList = { items: ShoppingItem[]; updatedAt: number };
/** Bir tarifin "Yaptım!" kaydı. Yalnızca eklenir, silinmez. */
export type Completion = { id: string; recipeId: string; methodId: string; at: number };
export type UserState = { inventory: Inventory; shoppingList: ShoppingList; completions: Completion[] };

export const EMPTY_USER_STATE: UserState = {
  inventory: { ids: [], updatedAt: 0 },
  shoppingList: { items: [], updatedAt: 0 },
  completions: [],
};

const VERSION = 2;

export function serializeUserState(state: UserState): string {
  return JSON.stringify({
    v: VERSION,
    inventory: state.inventory,
    shoppingList: state.shoppingList,
    completions: state.completions,
  });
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

/** Katalogdaki tarif ve yönteme ait, kimliği ve zamanı geçerli kayıtlar; `at`'e göre kararlı sıralı. */
function parseCompletions(value: unknown): Completion[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const rows: Completion[] = [];
  for (const row of value) {
    if (!isRecord(row)) continue;
    const { id, recipeId, methodId, at } = row;
    if (typeof id !== "string" || id === "" || seen.has(id)) continue;
    if (typeof recipeId !== "string" || typeof methodId !== "string") continue;
    if (!getRecipe(recipeId)?.methods.some((m) => m.id === methodId)) continue;
    if (typeof at !== "number" || !Number.isFinite(at)) continue;
    seen.add(id);
    rows.push({ id, recipeId, methodId, at });
  }
  return rows.sort((a, b) => a.at - b.at);
}

/**
 * kv-store'daki kaydı okur. v1 kayıtta tamamlanma yoktur, envanter ve liste korunur. Tanınmayan biçimde boş durum döner; geçersiz ya da
 * tekrar eden satırlar atılır, geri kalanı korunur.
 */
export function parseStoredUserState(raw: string | null): UserState {
  let data: unknown;
  try {
    data = raw === null ? null : JSON.parse(raw);
  } catch {
    return EMPTY_USER_STATE;
  }
  if (!isRecord(data) || (data.v !== 1 && data.v !== VERSION)) return EMPTY_USER_STATE;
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
    completions: data.v === 1 ? [] : parseCompletions(data.completions),
  };
}
