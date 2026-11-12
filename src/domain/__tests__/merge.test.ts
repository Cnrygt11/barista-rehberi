import { mergeUserStates, rebaseUserState } from "../merge";
import type { Completion, UserState } from "../userState";

const c = (id: string, at: number): Completion => ({ id, recipeId: "latte", methodId: "makine", at });
const state = (patch: Partial<UserState>): UserState => ({
  inventory: { ids: [], updatedAt: 0 },
  shoppingList: { items: [], updatedAt: 0 },
  completions: [],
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

// F1: kayıt okunamazken yapılan değişiklikler, kayıt okununca kayıttaki durumun üstüne uygulanır.
describe("rebaseUserState", () => {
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

  test("eklenen, çıkarılan ve işaretlenen öğeler kayda uygulanır; kayıttakiler kaybolmaz", () => {
    const base = state({
      inventory: { ids: ["buz"], updatedAt: 1 },
      shoppingList: { items: [{ itemId: "seker", checked: false }, { itemId: "kakao", checked: true }], updatedAt: 1 },
    });
    const local = state({
      inventory: { ids: ["tonik"], updatedAt: 9 }, // buz çıkarıldı, tonik eklendi
      shoppingList: { items: [{ itemId: "seker", checked: true }, { itemId: "dondurma", checked: false }], updatedAt: 9 },
      completions: [c("b", 2)],
    });
    expect(rebaseUserState(stored, base, local)).toEqual({
      inventory: { ids: ["sut", "krema", "tonik"], updatedAt: 9 },
      shoppingList: {
        items: [
          { itemId: "seker", checked: true },
          { itemId: "dondurma", checked: false },
        ],
        updatedAt: 9,
      },
      completions: [c("a", 1), c("b", 2)],
    });
  });

  test("boş taban ve tek ekleme: kayıttaki tam envanter korunur", () => {
    const local = state({ inventory: { ids: ["tonik"], updatedAt: 9 } });
    expect(rebaseUserState(stored, state({}), local).inventory).toEqual({ ids: ["sut", "buz", "krema", "tonik"], updatedAt: 9 });
  });

  test("değişiklik yoksa kayıttaki bölüm aynen kalır", () => {
    const result = rebaseUserState(stored, state({}), state({}));
    expect(result.inventory).toBe(stored.inventory);
    expect(result.shoppingList).toBe(stored.shoppingList);
  });
});
