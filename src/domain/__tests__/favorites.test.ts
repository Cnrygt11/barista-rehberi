import type { Completion } from "../userState";
import { mostMade, toggleFavorite } from "../favorites";

const c = (recipeId: string, at: number): Completion => ({ id: `${recipeId}-${at}`, recipeId, methodId: "x", at });
const EMPTY = { ids: [], updatedAt: 0 };

describe("toggleFavorite", () => {
  test("yoksa sona ekler", () =>
    expect(toggleFavorite({ ids: ["latte"], updatedAt: 1 }, "espresso", 5)).toEqual({ ids: ["latte", "espresso"], updatedAt: 5 }));

  test("varsa çıkarır", () => expect(toggleFavorite({ ids: ["latte"], updatedAt: 1 }, "latte", 5)).toEqual({ ids: [], updatedAt: 5 }));

  test("boştan ekler", () => expect(toggleFavorite(EMPTY, "latte", 2)).toEqual({ ids: ["latte"], updatedAt: 2 }));
});

describe("mostMade", () => {
  test("kayıt yoksa boş", () => expect(mostMade([])).toEqual([]));

  test("sayıya göre azalan", () =>
    expect(mostMade([c("latte", 1), c("espresso", 2), c("latte", 3)])).toEqual([
      { recipeId: "latte", count: 2 },
      { recipeId: "espresso", count: 1 },
    ]));

  test("eşit sayıda son yapılan önce", () =>
    expect(mostMade([c("espresso", 1), c("latte", 2), c("espresso", 3), c("latte", 4)]).map((m) => m.recipeId)).toEqual([
      "latte",
      "espresso",
    ]));

  test("katalogda olmayan tarif sayılmaz", () =>
    expect(mostMade([c("yok", 1), c("yok", 2), c("latte", 3)])).toEqual([{ recipeId: "latte", count: 1 }]));

  test("sınırı aşmaz", () =>
    expect(mostMade([c("latte", 1), c("espresso", 2), c("french-press", 3)], 2).map((m) => m.recipeId)).toEqual([
      "french-press",
      "espresso",
    ]));

  test("varsayılan sınır 5", () => {
    const many = Array.from({ length: 12 }, (_, i) => c(["latte", "espresso", "french-press"][i % 3], i));
    expect(mostMade(many).length).toBeLessThanOrEqual(5);
  });
});
