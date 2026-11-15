import {
  addMissing,
  clearChecked,
  moveCheckedToInventory,
  removeFromList,
  toggleChecked,
  toggleInventory,
} from "../shopping";
import type { Inventory, ShoppingItem, ShoppingList } from "../userState";

const NOW = 1000;

function inv(...ids: string[]): Inventory {
  return Object.freeze({ ids: Object.freeze(ids) as string[], updatedAt: 1 });
}

function list(...items: ShoppingItem[]): ShoppingList {
  return Object.freeze({ items: Object.freeze(items.map((i) => Object.freeze(i))) as ShoppingItem[], updatedAt: 1 });
}

describe("toggleInventory", () => {
  test("yoksa ekler", () => expect(toggleInventory(inv(), "sut", NOW)).toEqual({ ids: ["sut"], updatedAt: NOW }));
  test("varsa çıkarır", () =>
    expect(toggleInventory(inv("sut", "buz"), "sut", NOW)).toEqual({ ids: ["buz"], updatedAt: NOW }));
});

describe("addMissing", () => {
  test("listede olanı atlar, kalanı işaretsiz sona ekler", () =>
    expect(addMissing(list({ itemId: "sut", checked: true }), ["sut", "buz"], NOW)).toEqual({
      items: [
        { itemId: "sut", checked: true },
        { itemId: "buz", checked: false },
      ],
      updatedAt: NOW,
    }));

  test("eklenecek bir şey yoksa aynı nesne", () => {
    const l = list({ itemId: "sut", checked: false });
    expect(addMissing(l, ["sut"], NOW)).toBe(l);
    expect(addMissing(l, [], NOW)).toBe(l);
  });
});

describe("toggleChecked", () => {
  test("işareti tersine çevirir", () =>
    expect(toggleChecked(list({ itemId: "sut", checked: false }), "sut", NOW)).toEqual({
      items: [{ itemId: "sut", checked: true }],
      updatedAt: NOW,
    }));

  test("listede olmayan id için aynı nesne", () => {
    const l = list({ itemId: "sut", checked: false });
    expect(toggleChecked(l, "buz", NOW)).toBe(l);
  });
});

describe("clearChecked", () => {
  test("işaretlileri çıkarır", () =>
    expect(
      clearChecked(list({ itemId: "sut", checked: true }, { itemId: "buz", checked: false }), NOW),
    ).toEqual({ items: [{ itemId: "buz", checked: false }], updatedAt: NOW }));

  // İnceleme R4: sözlükte olmayan (gizli) öğe kayıtta kalır; görünmeyen öğe temizlenmez.
  test("sözlükte olmayan işaretli öğeyi silmez", () =>
    expect(
      clearChecked(list({ itemId: "sut", checked: true }, { itemId: "eski-surup", checked: true }), NOW),
    ).toEqual({ items: [{ itemId: "eski-surup", checked: true }], updatedAt: NOW }));

  test("yalnızca gizli işaretli öğe varsa değişmez", () => {
    const only = list({ itemId: "eski-surup", checked: true });
    expect(clearChecked(only, NOW)).toBe(only);
  });

  test("işaretli yoksa aynı nesne", () => {
    const l = list({ itemId: "buz", checked: false });
    expect(clearChecked(l, NOW)).toBe(l);
  });
});

// Kullanıcı isteği (2026-11-15): seçilenler tek düğmeyle mutfağa gönderilir.
describe("moveCheckedToInventory", () => {
  test("işaretli öğeler envantere eklenir ve listeden çıkar; işaretsizler kalır", () =>
    expect(
      moveCheckedToInventory(
        inv("buz"),
        list({ itemId: "sut", checked: true }, { itemId: "krema", checked: false }, { itemId: "seker", checked: true }),
        NOW,
      ),
    ).toEqual({
      inventory: { ids: ["buz", "sut", "seker"], updatedAt: NOW },
      shoppingList: { items: [{ itemId: "krema", checked: false }], updatedAt: NOW },
    }));

  test("envanterde olan öğe tekrar eklenmez", () =>
    expect(moveCheckedToInventory(inv("sut"), list({ itemId: "sut", checked: true }), NOW).inventory.ids).toEqual(["sut"]));

  test("işaretli yoksa iki nesne de aynı", () => {
    const i = inv();
    const l = list({ itemId: "sut", checked: false });
    const result = moveCheckedToInventory(i, l, NOW);
    expect(result.inventory).toBe(i);
    expect(result.shoppingList).toBe(l);
  });

  test("sözlükte olmayan işaretli öğe dokunulmadan kalır (görünmez öğe kuralı)", () =>
    expect(moveCheckedToInventory(inv(), list({ itemId: "eski-surup", checked: true }), NOW).shoppingList.items).toEqual([
      { itemId: "eski-surup", checked: true },
    ]));
});

describe("removeFromList", () => {
  test("öğeyi listeden çıkarır", () =>
    expect(
      removeFromList(list({ itemId: "sut", checked: false }, { itemId: "buz", checked: true }), "sut", NOW),
    ).toEqual({ items: [{ itemId: "buz", checked: true }], updatedAt: NOW }));

  test("listede yoksa aynı nesne", () => {
    const l = list({ itemId: "buz", checked: false });
    expect(removeFromList(l, "sut", NOW)).toBe(l);
  });
});
