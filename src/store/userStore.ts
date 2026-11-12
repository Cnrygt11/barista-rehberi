import * as Crypto from "expo-crypto";
import kv from "expo-sqlite/kv-store";
import { create } from "zustand";

import * as shopping from "../domain/shopping";
import {
  type Completion,
  EMPTY_USER_STATE,
  parseStoredUserState,
  serializeUserState,
  type UserState,
} from "../domain/userState";

const KEY = "user-state";

export type UserStore = UserState & {
  toggleInventory(itemId: string): void;
  addMissing(itemIds: readonly string[]): void;
  removeFromList(itemId: string): void;
  toggleChecked(itemId: string): void;
  moveToInventory(itemId: string): void;
  clearChecked(): void;
  /** "Yaptım!" kaydı ekler ve eklenen kaydı döner. */
  complete(recipeId: string, methodId: string): Completion;
};

// Mantık src/domain/shopping.ts'de; depo yalnızca çağırır ve sonucu yazar.
export const useUserStore = create<UserStore>()((set, get) => ({
  ...EMPTY_USER_STATE,
  toggleInventory: (itemId) =>
    set((s) => ({ inventory: shopping.toggleInventory(s.inventory, itemId, Date.now()) })),
  addMissing: (itemIds) =>
    set((s) => ({ shoppingList: shopping.addMissing(s.shoppingList, itemIds, Date.now()) })),
  removeFromList: (itemId) =>
    set((s) => ({ shoppingList: shopping.removeFromList(s.shoppingList, itemId, Date.now()) })),
  toggleChecked: (itemId) =>
    set((s) => ({ shoppingList: shopping.toggleChecked(s.shoppingList, itemId, Date.now()) })),
  moveToInventory: (itemId) =>
    set((s) => shopping.moveToInventory(s.inventory, s.shoppingList, itemId, Date.now())),
  clearChecked: () =>
    set((s) => ({ shoppingList: shopping.clearChecked(s.shoppingList, Date.now()) })),
  complete: (recipeId, methodId) => {
    const record: Completion = { id: Crypto.randomUUID(), recipeId, methodId, at: Date.now() };
    set({ completions: [...get().completions, record] });
    return record;
  },
}));

let hydrating = false;

/**
 * kv-store'daki kaydı depoya yükler. Okunamazsa boş durum (spec §8.4).
 * Yükleme geri yazılmaz: okuma hatası kayıtlı veriyi boş durumla ezmesin.
 */
export function hydrateUserStore(): void {
  let raw: string | null = null;
  try {
    raw = kv.getItemSync(KEY);
  } catch {
    raw = null;
  }
  hydrating = true;
  try {
    useUserStore.setState(parseStoredUserState(raw));
  } finally {
    hydrating = false;
  }
}

// kv-store senkron okunur: ilk karede doğru veri görünür.
hydrateUserStore();

useUserStore.subscribe((state, prev) => {
  if (hydrating) return;
  if (
    state.inventory === prev.inventory &&
    state.shoppingList === prev.shoppingList &&
    state.completions === prev.completions
  ) {
    return;
  }
  try {
    kv.setItemSync(KEY, serializeUserState(state));
  } catch {
    // Yazma hatası yutulur; uygulama bellekteki durumla devam eder.
  }
});
