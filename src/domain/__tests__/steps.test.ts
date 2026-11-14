import { getRecipe } from "../../content/recipes";
import { defaultSteps, methodSteps } from "../steps";

test("methodSteps: yöntemin adım sayısı", () => expect(methodSteps(getRecipe("latte")!, "moka")).toBe(5));

test("methodSteps: bilinmeyen yöntem → ilk yöntem", () => expect(methodSteps(getRecipe("latte")!, "x")).toBe(3));

// Kart ve Yol, Detay'ın açılışta seçeceği yöntemin (bestMethod) adım sayısını gösterir.
test("defaultSteps: boş mutfakta ilk yöntem", () =>
  expect(defaultSteps(getRecipe("latte")!, { ids: [], updatedAt: 0 })).toBe(3));

test("defaultSteps: Moka mutfağında Moka yöntemi", () =>
  expect(defaultSteps(getRecipe("latte")!, { ids: ["moka-pot", "sut-kopurtucu"], updatedAt: 0 })).toBe(5));
