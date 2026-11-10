import { ITEMS } from "../items";
import { BARISTA_PATH } from "../path";
import { getRecipe, RECIPES } from "../recipes";
import { validateCatalog } from "../validate";

test("gerçek katalog geçerli", () =>
  expect(validateCatalog({ recipes: RECIPES, items: ITEMS, path: BARISTA_PATH })).toEqual([]));

test("getRecipe", () => {
  expect(getRecipe("latte")?.name).toEqual({ tr: "Latte", en: "Latte" });
  expect(getRecipe("yok")).toBeUndefined();
});

test("latte iki yöntemli", () =>
  expect(getRecipe("latte")!.methods.map((m) => m.id)).toEqual(["makine", "moka"]));
