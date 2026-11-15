import { isKnownItem } from "../content/items";
import { toggleId } from "./idSet";
import type { Inventory, ShoppingItem, ShoppingList } from "./userState";

// Girdiler değiştirilmez. İçerik değişmediğinde girdi nesnesi aynen döner ve
// updatedAt güncellenmez (Aşama 5'teki "son yazan kazanır" birleştirmesi buna dayanır).

export const toggleInventory: (inv: Inventory, itemId: string, now: number) => Inventory = toggleId;

export function addMissing(list: ShoppingList, itemIds: readonly string[], now: number): ShoppingList {
  const added = itemIds.filter((id) => !list.items.some((item) => item.itemId === id));
  if (added.length === 0) return list;
  return {
    items: [...list.items, ...added.map((itemId) => ({ itemId, checked: false }))],
    updatedAt: now,
  };
}

export function removeFromList(list: ShoppingList, itemId: string, now: number): ShoppingList {
  if (!list.items.some((item) => item.itemId === itemId)) return list;
  return { items: list.items.filter((item) => item.itemId !== itemId), updatedAt: now };
}

export function toggleChecked(list: ShoppingList, itemId: string, now: number): ShoppingList {
  if (!list.items.some((item) => item.itemId === itemId)) return list;
  return {
    items: list.items.map((item) =>
      item.itemId === itemId ? { ...item, checked: !item.checked } : item,
    ),
    updatedAt: now,
  };
}

/** İşaretli ve görünen öğeleri çıkarır. Sözlükte olmayan (ekranda gizli) öğe kayıtta kalır. */
export function clearChecked(list: ShoppingList, now: number): ShoppingList {
  const cleared = (item: ShoppingItem) => item.checked && isKnownItem(item.itemId);
  if (!list.items.some(cleared)) return list;
  return { items: list.items.filter((item) => !cleared(item)), updatedAt: now };
}

/**
 * İşaretli (sözlükte bilinen) öğeleri envantere ekler ve listeden çıkarır; işaretsizler listede kalır.
 * İşaretli öğe yoksa iki nesne de aynen döner.
 */
export function moveCheckedToInventory(
  inv: Inventory,
  list: ShoppingList,
  now: number,
): { inventory: Inventory; shoppingList: ShoppingList } {
  const moved = list.items.filter((item) => item.checked && isKnownItem(item.itemId)).map((item) => item.itemId);
  if (moved.length === 0) return { inventory: inv, shoppingList: list };
  const added = moved.filter((id) => !inv.ids.includes(id));
  return {
    inventory: added.length === 0 ? inv : { ids: [...inv.ids, ...added], updatedAt: now },
    shoppingList: { items: list.items.filter((item) => !moved.includes(item.itemId)), updatedAt: now },
  };
}
