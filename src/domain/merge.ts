import { type Completion, compareCompletions, type UserState } from "./userState";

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
