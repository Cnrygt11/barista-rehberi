import { gains } from "../gains";
import type { Completion } from "../userState";

const c = (recipeId: string, at: number): Completion => ({ id: `${recipeId}-${at}`, recipeId, methodId: "x", at });
const ids = (g: ReturnType<typeof gains>) => g.newBadges.map((b) => b.id);

test("ilk latte", () => {
  const g = gains([], [c("latte", 1)]);
  expect(g).toMatchObject({ xp: 60, bonus: false, fromXp: 0, toXp: 60, levelUp: null });
  expect(ids(g)).toEqual(["ilk-fincan", "sutlu-severler"]);
});

test("french-press sonrası latte: level atlama", () => {
  const before = [c("french-press", 1)];
  const g = gains(before, [...before, c("latte", 2)]);
  expect(g).toMatchObject({ xp: 60, bonus: false, fromXp: 45, toXp: 105 });
  expect(g.levelUp?.level).toBe(2);
  expect(g.levelUp?.title.tr).toBe("Çırak");
  expect(ids(g)).toEqual(["sutlu-severler", "yolun-yarisi"]);
});

test("bonuslu", () => {
  const before = [c("french-press", 1), c("espresso", 2)];
  const g = gains(before, [...before, c("latte", 3)]);
  expect(g.xp).toBe(90);
  expect(g.bonus).toBe(true);
  expect(ids(g)).toEqual(expect.arrayContaining(["koleksiyoncu", "yol-tamam"]));
});
