import { mergeUserStates } from "../merge";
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
