import {
  type Completion,
  compareCompletions,
  type Favorites,
  type Inventory,
  type ShoppingList,
  type UserState,
} from "./userState";

/**
 * Kayıt okunamazken (boş durumdan başlayarak) yapılan değişiklikleri kayıttaki durumla birleştirir:
 * kayıttaki öğeler kaybolmaz, yeni eklenenler sona eklenir; kayıtlar `id`'ye göre birleşir.
 * Eklenecek öğe yoksa kayıttaki bölüm aynen döner.
 */
export function unionUserStates(stored: UserState, local: UserState): UserState {
  return {
    inventory: unionInventory(stored.inventory, local.inventory),
    shoppingList: unionList(stored.shoppingList, local.shoppingList),
    completions: mergeUserStates(local, stored).completions,
    favorites: unionFavorites(stored.favorites, local.favorites),
  };
}

function unionFavorites(stored: Favorites, local: Favorites): Favorites {
  const added = local.ids.filter((id) => !stored.ids.includes(id));
  return added.length === 0 ? stored : { ids: [...stored.ids, ...added], updatedAt: local.updatedAt };
}

function unionInventory(stored: Inventory, local: Inventory): Inventory {
  const added = local.ids.filter((id) => !stored.ids.includes(id));
  return added.length === 0 ? stored : { ids: [...stored.ids, ...added], updatedAt: local.updatedAt };
}

function unionList(stored: ShoppingList, local: ShoppingList): ShoppingList {
  const added = local.items.filter((i) => !stored.items.some((s) => s.itemId === i.itemId));
  return added.length === 0 ? stored : { items: [...stored.items, ...added], updatedAt: local.updatedAt };
}

/**
 * İki kullanıcı durumunu birleştirir (ana spec §8.1):
 * - kayıtlar `id`'ye göre birleşir (çift sayım yok), `compareCompletions` sırasıyla;
 * - envanter, liste ve favoriler: `updatedAt` büyük olan kazanır (eşitse `a`).
 * İdempotenttir: mergeUserStates(a, a) == a.
 */
export function mergeUserStates(a: UserState, b: UserState): UserState {
  const byId = new Map<string, Completion>();
  for (const c of [...a.completions, ...b.completions]) if (!byId.has(c.id)) byId.set(c.id, c);
  return {
    inventory: b.inventory.updatedAt > a.inventory.updatedAt ? b.inventory : a.inventory,
    shoppingList: b.shoppingList.updatedAt > a.shoppingList.updatedAt ? b.shoppingList : a.shoppingList,
    completions: [...byId.values()].sort(compareCompletions),
    favorites: b.favorites.updatedAt > a.favorites.updatedAt ? b.favorites : a.favorites,
  };
}
