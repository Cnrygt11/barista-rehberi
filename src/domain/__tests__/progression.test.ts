import type { Completion } from "../userState";
import { levelFor, replay } from "../progression";
import { played } from "../../test-utils/played";

const c = (recipeId: string, at: number): Completion => ({ id: `${recipeId}-${at}`, recipeId, methodId: "x", at });

// Kayıtlar uygulamadaki gibi damgalanır (played): Yol bonusu kayıt anında dondurulur.
describe("replay", () => {
  test("ilk French Press (5 adım) sıradaki: 50 + 25 bonus", () => {
    const r = replay(played([c("french-press", 1)]));
    expect(r.totalXp).toBe(75);
    expect(r.entries).toEqual([{ id: "french-press-1", xp: 75, bonus: true }]);
  });

  test("ilk latte (bilinmeyen yöntem → ilk yöntem, 3 adım) sıradaki değil: 30", () => {
    expect(replay([c("latte", 1)]).entries).toEqual([{ id: "latte-1", xp: 30, bonus: false }]);
  });

  test("tekrar: latte 2. kez 9", () => {
    expect(replay([c("latte", 1), c("latte", 2)]).entries[1]).toEqual({ id: "latte-2", xp: 9, bonus: false });
  });

  test("7. latte 0 XP", () => {
    const seven = [1, 2, 3, 4, 5, 6, 7].map((at) => c("latte", at));
    const r = replay(seven);
    expect(r.entries[6].xp).toBe(0);
    expect(r.totalXp).toBe(75);
  });

  test("bonus yalnızca sıradakine", () => {
    const r = replay(played([c("french-press", 1), c("espresso", 2), c("latte", 3)]));
    expect(r.entries.map((e) => e.xp)).toEqual([75, 45, 45]);
    expect(r.totalXp).toBe(165);
  });

  test("sırasız girdi aynı sonucu verir", () => {
    const stamped = played([c("french-press", 1), c("espresso", 2), c("latte", 3)]);
    const ordered = replay(stamped);
    const reversed = replay([...stamped].reverse());
    expect(reversed).toEqual(ordered);
  });

  test("eşit at'te girdi sırası sonucu değiştirmez", () => {
    const fp = { id: "a", recipeId: "french-press", methodId: "x", at: 5 };
    const latte = { id: "b", recipeId: "latte", methodId: "x", at: 5 };
    expect(replay([latte, fp])).toEqual(replay([fp, latte]));
  });

  test("katalogda olmayan tarif 0 XP, sıradakini etkilemez", () => {
    const r = replay(played([c("yok", 1), c("french-press", 2)]));
    expect(r.entries.map((e) => e.xp)).toEqual([0, 75]);
  });

  test("latte moka ile (5 adım): ilk 50, tekrar 15", () => {
    const r = replay([{ ...c("latte", 1), methodId: "moka" }, { ...c("latte", 2), methodId: "moka" }]);
    expect(r.entries.map((e) => e.xp)).toEqual([50, 15]);
  });

  test("kayda dondurulmuş adım sayısı katalogdan önce gelir", () => {
    expect(replay([{ ...c("latte", 1), steps: 8 }]).entries[0].xp).toBe(80);
  });

  test("counts tarif başına sayar", () => {
    expect(replay([c("latte", 1), c("latte", 2)]).counts).toEqual({ latte: 2 });
  });
});

describe("levelFor", () => {
  test.each([
    [0, 1, 0, 100],
    [99, 1, 0, 100],
    [100, 2, 100, 300],
    [299, 2, 100, 300],
    [300, 3, 300, 600],
    [1000, 5, 1000, 1500],
  ])("%i XP → level %i", (xp, level, floor, ceil) => {
    expect(levelFor(xp)).toMatchObject({ level, floor, ceil });
  });

  test.each([
    [0, "Çırak"],
    [100, "Çırak"],
    [300, "Kahve Meraklısı"],
    [5500, "Kahve Gurusu"],
    [50000, "Kahve Gurusu"],
  ])("%i XP unvanı %s", (xp, title) => {
    expect(levelFor(xp).title.tr).toBe(title);
  });

  test("11. level eşiği 5500", () => {
    expect(levelFor(5499).level).toBe(10);
    expect(levelFor(5500).level).toBe(11);
  });
});
