import {
  type Completion,
  compareCompletions,
  type Inventory,
  type ShoppingList,
  type UserState,
} from "./userState";

/**
 * `base`'den `local`'e yapılan değişiklikleri `stored`'un üstüne uygular (kayıt okunamazken
 * yapılan işlemler, kayıt okununca). Kayıttaki öğeler kaybolmaz; değişmeyen bölüm aynen döner.
 * Kayıtlar `id`'ye göre birleşir.
 */
export function rebaseUserState(stored: UserState, base: UserState, local: UserState): UserState {
  return {
    inventory: rebaseInventory(stored.inventory, base.inventory, local.inventory),
    shoppingList: rebaseList(stored.shoppingList, base.shoppingList, local.shoppingList),
    completions: mergeUserStates(local, stored).completions,
  };
}

function rebaseInventory(stored: Inventory, base: Inventory, local: Inventory): Inventory {
  const removed = base.ids.filter((id) => !local.ids.includes(id));
  const added = local.ids.filter((id) => !base.ids.includes(id));
  if (removed.length === 0 && added.length === 0) return stored;
  const kept = stored.ids.filter((id) => !removed.includes(id));
  return { ids: [...kept, ...added.filter((id) => !kept.includes(id))], updatedAt: local.updatedAt };
}

function rebaseList(stored: ShoppingList, base: ShoppingList, local: ShoppingList): ShoppingList {
  const baseChecked = new Map(base.items.map((i) => [i.itemId, i.checked]));
  const localChecked = new Map(local.items.map((i) => [i.itemId, i.checked]));
  const removed = new Set(base.items.filter((i) => !localChecked.has(i.itemId)).map((i) => i.itemId));
  const added = local.items.filter((i) => !baseChecked.has(i.itemId));
  const toggled = new Set(
    local.items.filter((i) => baseChecked.has(i.itemId) && baseChecked.get(i.itemId) !== i.checked).map((i) => i.itemId),
  );
  if (removed.size === 0 && added.length === 0 && toggled.size === 0) return stored;
  const kept = stored.items
    .filter((i) => !removed.has(i.itemId))
    .map((i) => (toggled.has(i.itemId) ? { ...i, checked: localChecked.get(i.itemId)! } : i));
  const keptIds = new Set(kept.map((i) => i.itemId));
  return { items: [...kept, ...added.filter((i) => !keptIds.has(i.itemId))], updatedAt: local.updatedAt };
}

/**
 * İki kullanıcı durumunu birleştirir (ana spec §8.1):
 * - kayıtlar `id`'ye göre birleşir (çift sayım yok), `compareCompletions` sırasıyla;
 * - envanter ve liste: `updatedAt` büyük olan kazanır (eşitse `a`).
 * İdempotenttir: mergeUserStates(a, a) == a.
 */
export function mergeUserStates(a: UserState, b: UserState): UserState {
  const byId = new Map<string, Completion>();
  for (const c of [...a.completions, ...b.completions]) if (!byId.has(c.id)) byId.set(c.id, c);
  return {
    inventory: b.inventory.updatedAt > a.inventory.updatedAt ? b.inventory : a.inventory,
    shoppingList: b.shoppingList.updatedAt > a.shoppingList.updatedAt ? b.shoppingList : a.shoppingList,
    completions: [...byId.values()].sort(compareCompletions),
  };
}
