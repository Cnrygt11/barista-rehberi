import type { Completion } from "../userState";
import { nextOnPath, pathProgress } from "../path";

const c = (recipeId: string, at: number): Completion => ({ id: `${recipeId}-${at}`, recipeId, methodId: "x", at });

test("boş kayıtta sıradaki ilk Yol kahvesi", () => {
  expect(nextOnPath([])).toBe("french-press");
  expect(pathProgress([])).toEqual({ done: 0, total: 3 });
});

test("sıra dışı yapılan kahve sıradakini değiştirmez, ilerlemeye sayılır", () => {
  expect(nextOnPath([c("latte", 1)])).toBe("french-press");
  expect(pathProgress([c("latte", 1)])).toEqual({ done: 1, total: 3 });
});

test("hepsi yapılınca sıradaki yok", () => {
  const all = [c("french-press", 1), c("espresso", 2), c("latte", 3)];
  expect(nextOnPath(all)).toBeNull();
  expect(pathProgress(all)).toEqual({ done: 3, total: 3 });
});

test("katalogda olmayan Yol id'leri yok sayılır", () => {
  expect(pathProgress([], ["yok", "latte"])).toEqual({ done: 0, total: 1 });
  expect(nextOnPath([], ["yok", "latte"])).toBe("latte");
});
