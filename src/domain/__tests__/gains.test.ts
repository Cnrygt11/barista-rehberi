import { gains } from "../gains";
import type { Completion } from "../userState";
import { played, playOne } from "../../test-utils/played";

const c = (recipeId: string, at: number): Completion => ({ id: `${recipeId}-${at}`, recipeId, methodId: "x", at });
const ids = (g: ReturnType<typeof gains>) => g.newBadges.map((b) => b.id);

// Kayıtlar uygulamadaki gibi damgalanır (played / playOne).
test("ilk latte", () => {
  const g = gains([], playOne([], c("latte", 1)));
  expect(g).toMatchObject({ xp: 30, bonus: false, fromXp: 0, toXp: 30, levelUp: null });
  expect(ids(g)).toEqual(["ilk-fincan", "sutlu-severler"]);
});

test("french-press sonrası latte: level atlama", () => {
  const before = played([c("french-press", 1)]);
  const g = gains(before, playOne(before, c("latte", 2)));
  expect(g).toMatchObject({ xp: 30, bonus: false, fromXp: 75, toXp: 105 });
  expect(g.levelUp?.level).toBe(2);
  expect(g.levelUp?.title.tr).toBe("Çırak");
  // Latte sıradaki durak değil (espresso): Yol'da ilerleme yok, Yol rozeti gelmez.
  expect(ids(g)).toEqual(["sutlu-severler"]);
});

test("bonus, zamanca en son kaydın değil yeni kaydın bilgisidir", () => {
  // Saat geri alınmış: yeni latte (at 500) eski french-press'ten (at 1000) önce sıralanır.
  const before = played([c("french-press", 1000)]);
  const g = gains(before, playOne(before, c("latte", 500)));
  expect(g.bonus).toBe(false);
});

test("katalogda olmayan eski kayıt hesabı bozmaz", () => {
  const before = played([c("yok", 1)]);
  const g = gains(before, playOne(before, c("latte", 2)));
  expect(g).toMatchObject({ xp: 30, fromXp: 0, toXp: 30 });
  expect(ids(g)).toEqual(["ilk-fincan", "sutlu-severler"]);
});

test("bonuslu", () => {
  const before = played([c("french-press", 1), c("espresso", 2)]);
  const g = gains(before, playOne(before, c("latte", 3)));
  expect(g.xp).toBe(45);
  expect(g.bonus).toBe(true);
  expect(ids(g)).toEqual(expect.arrayContaining(["koleksiyoncu", "yol-tamam"]));
});
