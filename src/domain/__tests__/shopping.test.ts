import {
  addMissing,
  clearChecked,
  moveToInventory,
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

describe("moveToInventory", () => {
  test("envantere ekler, listeden çıkarır", () =>
    expect(moveToInventory(inv(), list({ itemId: "sut", checked: true }), "sut", NOW)).toEqual({
      inventory: { ids: ["sut"], updatedAt: NOW },
      shoppingList: { items: [], updatedAt: NOW },
    }));

  test("öğe listede yoksa yine envantere ekler, liste aynı nesne", () => {
    const l = list({ itemId: "buz", checked: false });
    const result = moveToInventory(inv(), l, "sut", NOW);
    expect(result.inventory).toEqual({ ids: ["sut"], updatedAt: NOW });
    expect(result.shoppingList).toBe(l);
  });

  test("öğe zaten envanterdeyse envanter aynı nesne", () => {
    const i = inv("sut");
    const result = moveToInventory(i, list({ itemId: "sut", checked: true }), "sut", NOW);
    expect(result.inventory).toBe(i);
    expect(result.shoppingList).toEqual({ items: [], updatedAt: NOW });
  });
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
