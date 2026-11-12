// Bu dosya gerçek kataloğu denetler; jest.setup.ts'teki test kataloğu taklidi kapatılır.
jest.unmock("../recipes");
jest.unmock("../path");

import { inventorySections, isBasic, ITEMS } from "../items";
import { BARISTA_PATH } from "../path";
import { getRecipe, RECIPES } from "../recipes";
import { BADGES } from "../badges";
import { TITLES } from "../titles";
import { validateBadges, validateCatalog } from "../validate";

test("gerçek katalog geçerli", () =>
  expect(validateCatalog({ recipes: RECIPES, items: ITEMS, path: BARISTA_PATH })).toEqual([]));

test("gerçek rozetler ve unvanlar geçerli", () => expect(validateBadges(BADGES, TITLES)).toEqual([]));

test("getRecipe", () => {
  expect(getRecipe("latte")?.name).toEqual({ tr: "Latte", en: "Latte" });
  expect(getRecipe("yok")).toBeUndefined();
});

test("latte iki yöntemli", () =>
  expect(getRecipe("latte")!.methods.map((m) => m.id)).toEqual(["makine", "moka"]));

test("temel öğeler", () =>
  expect(ITEMS.filter((i) => i.basic).map((i) => i.id).sort()).toEqual(["bardak", "fincan", "su"]));

test("isBasic", () => {
  expect(isBasic("su")).toBe(true);
  expect(isBasic("sut")).toBe(false);
});

test.each(["espresso", "french-press"])("%s: terazi isteğe bağlı ve ipucu var", (id) => {
  const method = getRecipe(id)!.methods[0];
  expect(method.equipment.find((e) => e.itemId === "terazi")).toEqual({ itemId: "terazi", optional: true });
  expect(method.steps[0].tip).toEqual({
    tr: "Terazin yoksa: 1 ölçü kaşığı yaklaşık 7 g.",
    en: "No scale? One coffee scoop is about 7 g.",
  });
});

describe("inventorySections", () => {
  test("önce ekipman kategorileri, sözlük sırasıyla", () =>
    expect(inventorySections().map((s) => s.key)).toEqual([
      "Coffee machines",
      "Brewing gear",
      "Accessories",
      "Coffee",
      "Dairy",
      "Sweeteners",
      "Other",
    ]));

  test("temel öğeler yok", () => {
    const ids = inventorySections().flatMap((s) => s.items.map((i) => i.id));
    for (const id of ["su", "fincan", "bardak"]) expect(ids).not.toContain(id);
    expect(ids).toHaveLength(ITEMS.length - 3);
  });
});
