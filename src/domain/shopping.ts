import { isKnownItem } from "../content/items";
import type { Inventory, ShoppingItem, ShoppingList } from "./userState";

// Girdiler değiştirilmez. İçerik değişmediğinde girdi nesnesi aynen döner ve
// updatedAt güncellenmez (Aşama 5'teki "son yazan kazanır" birleştirmesi buna dayanır).

export function toggleInventory(inv: Inventory, itemId: string, now: number): Inventory {
  const ids = inv.ids.includes(itemId)
    ? inv.ids.filter((id) => id !== itemId)
    : [...inv.ids, itemId];
  return { ids, updatedAt: now };
}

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

export function moveToInventory(
  inv: Inventory,
  list: ShoppingList,
  itemId: string,
  now: number,
): { inventory: Inventory; shoppingList: ShoppingList } {
  const inventory = inv.ids.includes(itemId) ? inv : { ids: [...inv.ids, itemId], updatedAt: now };
  const shoppingList = list.items.some((item) => item.itemId === itemId)
    ? { items: list.items.filter((item) => item.itemId !== itemId), updatedAt: now }
    : list;
  return { inventory, shoppingList };
}
