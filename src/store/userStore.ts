import * as Crypto from "expo-crypto";
import kv from "expo-sqlite/kv-store";
import { AppState } from "react-native";
import { create } from "zustand";

import { mergeUserStates } from "../domain/merge";
import { stampCompletion } from "../domain/progress";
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
    const before = get().completions;
    // Yol bonusu ve yeni rozetler kayıt anında kayda dondurulur (katalog büyüse de kaybolmaz).
    const draft: Completion = { id: Crypto.randomUUID(), recipeId, methodId, at: Date.now() };
    const record = stampCompletion(before, draft);
    set({ completions: [...before, record] });
    return record;
  },
}));

let hydrating = false;
// Açılıştaki okuma hata verdiyse kayıtlı veri bilinmiyor: bellekteki durum onun üstüne yazılmaz.
let readFailed = false;

/** Envanter ve liste değişiklikleri bu süre içinde toplanıp tek yazımla kaydedilir. */
export const WRITE_DELAY_MS = 500;
let pending: ReturnType<typeof setTimeout> | null = null;

/**
 * Deponun o anki son durumunu kv-store'a yazar. Yazımlar senkron: zaman uyumsuz bir yazım
 * sonradan bitip yeni durumun üstüne eski durumu yazamaz.
 */
function write(): void {
  if (pending !== null) {
    clearTimeout(pending);
    pending = null;
  }
  try {
    kv.setItemSync(KEY, serializeUserState(useUserStore.getState()));
  } catch {
    // Yazma hatası yutulur; uygulama bellekteki durumla devam eder.
  }
}

/** Bekleyen yazımı hemen yapar (arka plana geçiş, kapanış). */
export function flushUserStore(): void {
  if (pending !== null) write();
}

/**
 * kv-store'daki kaydı depoya yükler. Okunamazsa boş durum (spec §8.4).
 * Önce bekleyen yazım yapılır: kaydedilmemiş değişiklik düşmez.
 * Yükleme geri yazılmaz: okuma hatası kayıtlı veriyi boş durumla ezmesin.
 */
export function hydrateUserStore(): void {
  flushUserStore();
  let raw: string | null = null;
  readFailed = false;
  try {
    raw = kv.getItemSync(KEY);
  } catch {
    raw = null;
    readFailed = true;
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
  if (readFailed) {
    // Kayıt yeniden okunmaya çalışılır. Okunursa bellekteki durumla birleştirilir; bu setState
    // aboneliği tekrar çağırır ve birleşik durum yazılır. Okunamazsa yazılmaz, kayıt korunur.
    let raw: string | null;
    try {
      raw = kv.getItemSync(KEY);
    } catch {
      return;
    }
    readFailed = false;
    useUserStore.setState(mergeUserStates(state, parseStoredUserState(raw)));
    return;
  }
  // "Yaptım!" kaydı en değerli veri: hemen yazılır (bekleyen envanter ve liste de bu yazımda).
  if (state.completions !== prev.completions) {
    write();
    return;
  }
  // Envanter ve liste: art arda işaretlemeler tek yazıma toplanır, yazılan son durumdur.
  if (pending === null) pending = setTimeout(write, WRITE_DELAY_MS);
});

// Arka plana geçişte (ve oradan kapanışta) bekleyen yazım kaybolmasın.
AppState.addEventListener("change", (status) => {
  if (status !== "active") flushUserStore();
});
