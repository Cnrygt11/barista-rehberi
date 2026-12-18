import { getItem } from "../content/items";

import type { IdSet } from "./idSet";

export type Inventory = IdSet;
export type ShoppingItem = { itemId: string; checked: boolean };
export type ShoppingList = { items: ShoppingItem[]; updatedAt: number };
/**
 * Bir tarifin "Yaptım!" kaydı. Yalnızca eklenir, silinmez, değişmez.
 * `bonus` ve `badges` kayıt anında o günkü katalog ve Yol'la hesaplanıp dondurulur: katalog ya da
 * Yol sonradan değişse de kazanılan Yol bonusu ve rozetler kaybolmaz (asama-4-kararlar).
 */
export type Completion = {
  id: string;
  recipeId: string;
  methodId: string;
  at: number;
  /** Yol bonusu: durağı tamamlayan yapış (v7'den önce: sıradaki kahvenin ilk yapışı). */
  bonus?: true;
  /**
   * Kayıt anında bu kahve Yol'da sıradaki duraktı: durağı bu kayıt tamamlar. Sırası gelmeden
   * (Keşfet'ten) yapılan kahve durağı tamamlamaz (kullanıcı kararı, 2026-11-16).
   */
  stop?: true;
  /** Bu kayıtla ilk kez kazanılan rozetlerin id'leri. */
  badges?: string[];
  /** Kayıt anındaki yöntemin adım sayısı: tarif sonradan düzeltilse de kazanılan XP değişmez. */
  steps?: number;
  /**
   * Seçilen aroma (yalnızca aromalı tarifte). XP, favori, sık yapılanlar, rozet ve Yol tarif başına
   * sayar; aroma ileride kullanılsın diye saklanır.
   */
  aroma?: string;
};
/** Favori tarif id'leri, ekleniş sırasıyla. Aşama 5 birleştirmesi: `updatedAt` büyük olan kazanır. */
export type Favorites = IdSet;
export type UserState = {
  inventory: Inventory;
  shoppingList: ShoppingList;
  completions: Completion[];
  favorites: Favorites;
  /** Barista Yolu'nda kullanıcının atladığı duraklar (tarif id'leri). Mutfaktan bağımsız. */
  skipped: IdSet;
};

export const EMPTY_USER_STATE: UserState = {
  inventory: { ids: [], updatedAt: 0 },
  shoppingList: { items: [], updatedAt: 0 },
  completions: [],
  favorites: { ids: [], updatedAt: 0 },
  skipped: { ids: [], updatedAt: 0 },
};

// v3: tamamlanma kayıtlarında dondurulmuş `bonus` ve `badges`. v2 kayıtlar çökmeden ve kayıpsız
// okunur, ama dondurulmuş alanları yoktur: Yol bonusları ve kataloğa bağlı rozetleri geriye dönük
// hesaplanmaz (Aşama 4 kayıtları test verisiydi; kullanıcı kararı).
// v4: tamamlanma kayıtlarında dondurulmuş `steps` (XP adım sayısından). v3 kayıtlar kayıpsız
// okunur; `steps` alanı olmayan kaydın XP'si katalogdaki yöntemden hesaplanır.
// v5: favoriler. v1–v4 kayıtlar boş favorilerle okunur.
// v6: Barista Yolu'nda atlanan duraklar. v1–v5 kayıtlar boş atlamalarla okunur.
// v7: durağı tamamlayan kayıtta `stop`. v2–v6 kayıtlar kayıpsız okunur ama `stop` alanları yoktur:
// Yol'da durak tamamlamazlar, geriye dönük damgalanmazlar (yayın öncesi kayıtlar test verisi).
// v8: kayıtta seçilen aroma. v2–v7 kayıtlar kayıpsız okunur, aroma alanları yoktur.
const VERSION = 8;

export function serializeUserState(state: UserState): string {
  return JSON.stringify({
    v: VERSION,
    inventory: state.inventory,
    shoppingList: state.shoppingList,
    completions: state.completions,
    favorites: state.favorites,
    skipped: state.skipped,
  });
}

/**
 * Saklanabilir öğe id'si: boş olmayan metin ve temel öğe değil. Sözlükte olmayan id (sonradan
 * kaldırılan ya da adı değişen öğe) kayıtta korunur; ekranlar onu göstermez (tamamlanma kaydıyla aynı kural).
 */
function isStorableId(id: unknown): id is string {
  return typeof id === "string" && id !== "" && getItem(id)?.basic !== true;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const timestamp = (value: unknown) => (typeof value === "number" && Number.isFinite(value) ? value : 0);

/** Kayıt sırası: önce `at`, eşitse `id` (iki cihazın kayıtları birleşince de aynı sıra). */
export const compareCompletions = (a: Completion, b: Completion) =>
  a.at - b.at || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);

/**
 * Biçimi geçerli kayıtlar, `compareCompletions` sırasıyla. Katalogda olmayan tarif ya da yöntem
 * kaydı korunur (ana spec §5.2: kayıtlar silinmez); hesaplar onları yok sayar.
 */
function parseCompletions(value: unknown): Completion[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const rows: Completion[] = [];
  for (const row of value) {
    if (!isRecord(row)) continue;
    const { id, recipeId, methodId, at } = row;
    if (typeof id !== "string" || id === "" || seen.has(id)) continue;
    if (typeof recipeId !== "string" || typeof methodId !== "string") continue;
    if (typeof at !== "number" || !Number.isFinite(at)) continue;
    seen.add(id);
    const completion: Completion = { id, recipeId, methodId, at };
    // Dondurulmuş alanlar bozuksa yalnızca alan düşer, kayıt korunur.
    if (row.bonus === true) completion.bonus = true;
    if (row.stop === true) completion.stop = true;
    const badges = parseBadgeIds(row.badges);
    if (badges.length > 0) completion.badges = badges;
    // Bozuk bir adım sayısı XP hesabını taşırmasın. Alan düşünce katalogdaki adım sayısı kullanılır.
    if (typeof row.steps === "number" && Number.isInteger(row.steps) && row.steps > 0 && row.steps <= 1000) {
      completion.steps = row.steps;
    }
    if (typeof row.aroma === "string" && row.aroma !== "") completion.aroma = row.aroma;
    rows.push(completion);
  }
  return rows.sort(compareCompletions);
}

function parseBadgeIds(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.filter((id): id is string => typeof id === "string" && id !== ""))];
}

/** Kimlik kümesi bölümü: biçim bozuksa boş küme; geçersiz ve tekrar eden id'ler atılır. */
function parseIdSet(value: unknown, keep: (id: unknown) => id is string): IdSet {
  if (!isRecord(value) || !Array.isArray(value.ids)) return { ids: [], updatedAt: 0 };
  return { ids: [...new Set(value.ids.filter(keep))], updatedAt: timestamp(value.updatedAt) };
}

const parseInventory = (value: unknown): Inventory => parseIdSet(value, isStorableId);

function parseShoppingList(value: unknown): ShoppingList {
  if (!isRecord(value) || !Array.isArray(value.items)) return EMPTY_USER_STATE.shoppingList;
  const seen = new Set<string>();
  const items: ShoppingItem[] = [];
  for (const row of value.items) {
    if (!isRecord(row) || !isStorableId(row.itemId) || typeof row.checked !== "boolean") continue;
    if (seen.has(row.itemId)) continue;
    seen.add(row.itemId);
    items.push({ itemId: row.itemId, checked: row.checked });
  }
  return { items, updatedAt: timestamp(value.updatedAt) };
}

/**
 * kv-store'daki kaydı okur. Tanınmayan biçimde (bozuk JSON, nesne değil, bilinmeyen sürüm) null
 * döner: çağıran ezmeden önce ham metni saklar (depo yedekler). Bölümler ayrı ayrı okunur:
 * biri bozuksa yalnızca o bölüm boş olur, diğerleri (özellikle tamamlanma geçmişi) korunur.
 * v1 kayıtta tamamlanma yoktur. Geçersiz ya da tekrar eden satırlar atılır.
 */
export function readStoredUserState(raw: string): UserState | null {
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return null;
  }
  // Bilinen sürümler 1..VERSION (her biri okunabilir); `typeof` tip daraltması için.
  if (!isRecord(data) || typeof data.v !== "number" || !Number.isInteger(data.v) || data.v < 1 || data.v > VERSION) return null;
  return {
    inventory: parseInventory(data.inventory),
    shoppingList: parseShoppingList(data.shoppingList),
    completions: data.v === 1 ? [] : parseCompletions(data.completions),
    favorites: parseFavorites(data.favorites),
    skipped: parseIdSet(data.skipped, isNonEmptyString),
  };
}

/** Katalogda olmayan favori id'si saklanır (ekranlar göstermez); geçersiz ve tekrar edenler atılır. */
const isNonEmptyString = (id: unknown): id is string => typeof id === "string" && id !== "";

const parseFavorites = (value: unknown): Favorites => parseIdSet(value, isNonEmptyString);
