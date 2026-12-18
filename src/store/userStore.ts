import * as Crypto from "expo-crypto";
import kv from "expo-sqlite/kv-store";
import { AppState } from "react-native";
import { create } from "zustand";

import { getRecipe } from "../content/recipes";
import { resolveMethod } from "../domain/aroma";
import { toggleFavorite } from "../domain/favorites";
import { setId } from "../domain/idSet";
import { unionUserStates } from "../domain/merge";
import { stampCompletion } from "../domain/progress";
import * as shopping from "../domain/shopping";
import { methodSteps } from "../domain/steps";
import {
  type Completion,
  EMPTY_USER_STATE,
  readStoredUserState,
  serializeUserState,
  type UserState,
} from "../domain/userState";

const KEY = "user-state";
/** Tanınmayan kaydın ham kopyası (Aşama 5'te ya da yeni sürümde kurtarılabilir). */
const BACKUP_KEY = "user-state-yedek";

export type UserStore = UserState & {
  toggleInventory(itemId: string): void;
  addMissing(itemIds: readonly string[]): void;
  removeFromList(itemId: string): void;
  toggleChecked(itemId: string): void;
  /** İşaretlileri mutfağa (envantere) gönderir. */
  moveCheckedToInventory(): void;
  clearChecked(): void;
  /** Tarifi favorilere ekler ya da çıkarır. */
  toggleFavorite(recipeId: string): void;
  /** Barista Yolu durağını atlar ya da atlamayı geri alır. */
  setSkipped(recipeId: string, skipped: boolean): void;
  /** "Yaptım!" kaydı ekler ve eklenen kaydı döner. Aromalı tarifte aroma verilmezse ilk aroma. */
  complete(recipeId: string, methodId: string, aromaId?: string): Completion;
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
  moveCheckedToInventory: () =>
    set((s) => shopping.moveCheckedToInventory(s.inventory, s.shoppingList, Date.now())),
  clearChecked: () =>
    set((s) => ({ shoppingList: shopping.clearChecked(s.shoppingList, Date.now()) })),
  toggleFavorite: (recipeId) =>
    set((s) => ({ favorites: toggleFavorite(s.favorites, recipeId, Date.now()) })),
  setSkipped: (recipeId, skipped) => set((s) => ({ skipped: setId(s.skipped, recipeId, skipped, Date.now()) })),
  complete: (recipeId, methodId, aromaId) => {
    // Açılışta kayıt okunamadıysa önce okunur: yeni kayıt gerçek geçmişe göre damgalanmalı.
    recoverAfterReadFailure();
    const before = get().completions;
    // Yol bonusu ve yeni rozetler kayıt anında kayda dondurulur (katalog büyüse de kaybolmaz).
    // Kayıt hâlâ okunamıyorsa geçmiş bilinmiyor: kazanım damgalanmaz (sonra yanlış bonus kalıcılaşmasın).
    // Saat geri alınsa veya iki kayıt aynı milisaniyeye denk gelse de ilk yapış ve tekrar sırası korunur.
    const at = Math.max(Date.now(), (before[before.length - 1]?.at ?? 0) + 1);
    const draft: Completion = { id: Crypto.randomUUID(), recipeId, methodId, at };
    // Adım sayısı geçmişe bağlı değil: okuma hatasında da yazılır (XP'yi bu dondurulmuş sayı belirler).
    const recipe = getRecipe(recipeId);
    if (recipe) {
      draft.steps = resolveMethod(recipe, methodId, aromaId)?.steps.length ?? methodSteps(recipe, methodId);
      // Yalnızca tarifte tanımlı aroma yazılır (kayıt "aromalı tarifte seçilen aroma"dır).
      const aroma = aromaId ?? recipe.aromas?.[0].id;
      if (recipe.aromas?.some((a) => a.id === aroma)) draft.aroma = aroma;
    }
    const record = readFailed ? draft : stampCompletion(before, draft, get().skipped.ids);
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
let writeFailed = false;

/**
 * Deponun o anki son durumunu kv-store'a yazar. Yazımlar senkron: zaman uyumsuz bir yazım
 * sonradan bitip yeni durumun üstüne eski durumu yazamaz.
 */
function write(retry = true): void {
  if (pending !== null) {
    clearTimeout(pending);
    pending = null;
  }
  try {
    kv.setItemSync(KEY, serializeUserState(useUserStore.getState()));
    writeFailed = false;
  } catch {
    // Geçici hata için bir kez daha dene. Kalıcı hatada sonraki değişiklik veya arka plana geçişi bekle.
    writeFailed = true;
    if (retry) pending = setTimeout(() => write(false), WRITE_DELAY_MS);
  }
}

/** Bekleyen yazımı hemen yapar (arka plana geçiş, kapanış). */
export function flushUserStore(): void {
  if (pending !== null || writeFailed) write();
}

/**
 * kv-store'daki kaydı depoya yükler. Okunamazsa boş durum (spec §8.4).
 * Önce bekleyen yazım yapılır: kaydedilmemiş değişiklik düşmez.
 * Yükleme geri yazılmaz: okuma hatası kayıtlı veriyi boş durumla ezmesin.
 */
export function hydrateUserStore(): void {
  flushUserStore();
  if (writeFailed) return;
  let raw: string | null = null;
  readFailed = false;
  try {
    raw = kv.getItemSync(KEY);
  } catch {
    raw = null;
    readFailed = true;
  }
  let state = EMPTY_USER_STATE;
  if (raw !== null) {
    const parsed = readOrBackup(raw);
    // Tanınmayan kayıt yedeklenemediyse okuma hatası gibi davranılır: ana kayıt ezilmez.
    if (parsed === null) readFailed = true;
    else state = parsed;
  }
  hydrating = true;
  try {
    useUserStore.setState(state);
  } finally {
    hydrating = false;
  }
}

/**
 * Kaydı okur. Tanınmayan kayıt (bozuk ya da daha yeni sürüm) ezilmeden önce yedeklenir ve boş
 * durum döner. Yedek yazılamazsa null: çağıran ana kaydın üstüne yazmamalı.
 */
function readOrBackup(raw: string): UserState | null {
  const parsed = readStoredUserState(raw);
  if (parsed !== null) return parsed;
  return backupUnrecognized(raw) ? EMPTY_USER_STATE : null;
}

/**
 * Ham metni yedekler; başarılıysa true. İlk yedek `user-state-yedek`'e yazılır; o doluysa ve
 * metin farklıysa zaman damgalı ayrı bir anahtara (hiçbir yedeğin üstüne yazılmaz).
 */
function backupUnrecognized(raw: string): boolean {
  try {
    // Aynı metin herhangi bir yedekte zaten varsa yeniden yazılmaz (her açılışta kopya birikmesin).
    const keys = kv.getAllKeysSync().filter((k) => k === BACKUP_KEY || k.startsWith(`${BACKUP_KEY}-`));
    if (keys.some((k) => kv.getItemSync(k) === raw)) return true;
    kv.setItemSync(keys.includes(BACKUP_KEY) ? `${BACKUP_KEY}-${Date.now()}` : BACKUP_KEY, raw);
    return true;
  } catch {
    return false;
  }
}

/**
 * Açılışta okuma hata verdiyse kaydı yeniden okumayı dener. Okunursa hata sırasında yapılan
 * değişiklikler (açılıştaki boş durumdan bu yana) kayıttaki durumla birleştirilir; bu setState
 * aboneliği çağırır ve sonuç yazılır. Okunamazsa hiçbir şey yazılmaz, kayıt korunur.
 */
function recoverAfterReadFailure(): void {
  if (!readFailed) return;
  let raw: string | null;
  try {
    raw = kv.getItemSync(KEY);
  } catch {
    return;
  }
  const stored = raw === null ? EMPTY_USER_STATE : readOrBackup(raw);
  // Tanınmayan kayıt yedeklenemedi: hâlâ okunamaz sayılır, bir sonraki değişiklikte yeniden denenir.
  if (stored === null) return;
  readFailed = false;
  useUserStore.setState(unionUserStates(stored, useUserStore.getState()));
}

// kv-store senkron okunur: ilk karede doğru veri görünür.
hydrateUserStore();

useUserStore.subscribe((state, prev) => {
  if (hydrating) return;
  if (
    state.inventory === prev.inventory &&
    state.shoppingList === prev.shoppingList &&
    state.completions === prev.completions &&
    state.favorites === prev.favorites &&
    state.skipped === prev.skipped
  ) {
    return;
  }
  if (readFailed) {
    recoverAfterReadFailure();
    return;
  }
  // "Yaptım!" kaydı en değerli veri: hemen yazılır (bekleyen envanter ve liste de bu yazımda).
  if (state.completions !== prev.completions) {
    write();
    return;
  }
  // Envanter, liste, favoriler ve atlamalar: art arda değişiklikler tek yazıma toplanır, yazılan son durumdur.
  if (pending === null) pending = setTimeout(write, WRITE_DELAY_MS);
});

// Arka plana geçişte (ve oradan kapanışta) bekleyen yazım kaybolmasın.
AppState.addEventListener("change", (status) => {
  if (status !== "active") flushUserStore();
});
