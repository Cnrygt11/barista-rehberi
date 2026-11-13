import { isKnownItem } from "@/content/items";
import type { ShoppingItem } from "@/domain/userState";

import { useUserStore } from "./userStore";

// Sözlükte olmayan öğe id'si (sonradan kaldırılan ya da adı değişen) kayıtta korunur ama
// ekranlar onu görmez (asama-4-kararlar). Kural tek yerde: ekranlar envanteri ve listeyi
// bu seçicilerle okur. Depodaki diziler değişmez; aynı dizi için aynı sonuç döner.
const idsCache = new WeakMap<readonly string[], string[]>();
const itemsCache = new WeakMap<readonly ShoppingItem[], ShoppingItem[]>();

/** Envanterdeki, sözlükte olan öğe id'leri. */
export function visibleIds(ids: readonly string[]): string[] {
  let hit = idsCache.get(ids);
  if (!hit) {
    hit = ids.filter(isKnownItem);
    idsCache.set(ids, hit);
  }
  return hit;
}

/** Alışveriş listesindeki, sözlükte olan öğeler. */
export function visibleItems(items: readonly ShoppingItem[]): ShoppingItem[] {
  let hit = itemsCache.get(items);
  if (!hit) {
    hit = items.filter((i) => isKnownItem(i.itemId));
    itemsCache.set(items, hit);
  }
  return hit;
}

export const useVisibleInventoryIds = () => useUserStore((s) => visibleIds(s.inventory.ids));
export const useVisibleShoppingItems = () => useUserStore((s) => visibleItems(s.shoppingList.items));
