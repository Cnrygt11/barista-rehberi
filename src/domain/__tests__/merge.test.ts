import { mergeUserStates, unionUserStates } from "../merge";
import type { Completion, UserState } from "../userState";

const c = (id: string, at: number): Completion => ({ id, recipeId: "latte", methodId: "makine", at });
const state = (patch: Partial<UserState>): UserState => ({
  inventory: { ids: [], updatedAt: 0 },
  shoppingList: { items: [], updatedAt: 0 },
  completions: [],
  favorites: { ids: [], updatedAt: 0 },
  skipped: { ids: [], updatedAt: 0 },
  ...patch,
});

test("kayıtlar id'ye göre birleşir, tekrar yok, sıralı", () => {
  const merged = mergeUserStates(state({ completions: [c("a", 1), c("c", 3)] }), state({ completions: [c("b", 2), c("a", 1)] }));
  expect(merged.completions.map((x) => x.id)).toEqual(["a", "b", "c"]);
});

test("envanter ve liste: updatedAt büyük olan kazanır", () => {
  const older = state({
    inventory: { ids: ["sut"], updatedAt: 5 },
    shoppingList: { items: [{ itemId: "buz", checked: false }], updatedAt: 9 },
  });
  const newer = state({
    inventory: { ids: ["krema"], updatedAt: 7 },
    shoppingList: { items: [], updatedAt: 3 },
  });
  const merged = mergeUserStates(older, newer);
  expect(merged.inventory.ids).toEqual(["krema"]);
  expect(merged.shoppingList.items).toEqual([{ itemId: "buz", checked: false }]);
});

test("birleştirme idempotent", () => {
  const a = state({ completions: [c("a", 1)], inventory: { ids: ["sut"], updatedAt: 2 } });
  expect(mergeUserStates(a, a)).toEqual(a);
});

// F1: kayıt okunamazken (boş durumdan) yapılan değişiklikler, kayıt okununca kayıttakiyle birleşir.
describe("unionUserStates", () => {
  const stored = state({
    inventory: { ids: ["sut", "buz", "krema"], updatedAt: 5 },
    shoppingList: {
      items: [
        { itemId: "seker", checked: false },
        { itemId: "kakao", checked: true },
      ],
      updatedAt: 6,
    },
    completions: [c("a", 1)],
  });

  test("kayıttakiler kaybolmaz, yeni öğeler ve kayıtlar eklenir", () => {
    const local = state({
      inventory: { ids: ["buz", "tonik"], updatedAt: 9 },
      shoppingList: { items: [{ itemId: "seker", checked: true }, { itemId: "dondurma", checked: false }], updatedAt: 9 },
      completions: [c("b", 2)],
    });
    expect(unionUserStates(stored, local)).toEqual({
      inventory: { ids: ["sut", "buz", "krema", "tonik"], updatedAt: 9 },
      shoppingList: {
        items: [
          { itemId: "seker", checked: false },
          { itemId: "kakao", checked: true },
          { itemId: "dondurma", checked: false },
        ],
        updatedAt: 9,
      },
      completions: [c("a", 1), c("b", 2)],
      favorites: { ids: [], updatedAt: 0 },
      skipped: { ids: [], updatedAt: 0 },
    });
  });

  test("eklenecek öğe yoksa kayıttaki bölüm aynen kalır", () => {
    const result = unionUserStates(stored, state({}));
    expect(result.inventory).toBe(stored.inventory);
    expect(result.shoppingList).toBe(stored.shoppingList);
  });
});

describe("favoriler", () => {
  test("mergeUserStates: updatedAt büyük olan kazanır", () => {
    const older = state({ favorites: { ids: ["latte"], updatedAt: 5 } });
    const newer = state({ favorites: { ids: ["espresso"], updatedAt: 8 } });
    expect(mergeUserStates(older, newer).favorites.ids).toEqual(["espresso"]);
    expect(mergeUserStates(newer, older).favorites.ids).toEqual(["espresso"]);
  });

  test("unionUserStates: kayıttaki favoriler kalır, yeniler eklenir", () => {
    const stored = state({ favorites: { ids: ["latte"], updatedAt: 5 } });
    const local = state({ favorites: { ids: ["espresso"], updatedAt: 9 } });
    expect(unionUserStates(stored, local).favorites).toEqual({ ids: ["latte", "espresso"], updatedAt: 9 });
  });

  test("unionUserStates: eklenecek favori yoksa kayıttaki aynen döner", () => {
    const stored = state({ favorites: { ids: ["latte"], updatedAt: 5 } });
    expect(unionUserStates(stored, state({})).favorites).toBe(stored.favorites);
  });
});

describe("atlanan duraklar", () => {
  test("mergeUserStates: updatedAt büyük olan kazanır", () => {
    const older = state({ skipped: { ids: ["v60"], updatedAt: 5 } });
    const newer = state({ skipped: { ids: ["chemex"], updatedAt: 8 } });
    expect(mergeUserStates(older, newer).skipped.ids).toEqual(["chemex"]);
  });

  test("unionUserStates: kayıttaki atlamalar kalır, yeniler eklenir", () => {
    const stored = state({ skipped: { ids: ["v60"], updatedAt: 5 } });
    const local = state({ skipped: { ids: ["chemex"], updatedAt: 9 } });
    expect(unionUserStates(stored, local).skipped).toEqual({ ids: ["v60", "chemex"], updatedAt: 9 });
  });
});
