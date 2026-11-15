import type { Completion } from "../userState";
import { pathOf } from "../path";

// Test kataloğu: demleme [french-press], espresso [espresso, latte].
const c = (recipeId: string, at: number): Completion => ({ id: `${recipeId}-${at}`, recipeId, methodId: "x", at });
const statuses = (s: ReturnType<typeof pathOf>) => s.stops.map((x) => [x.recipeId, x.status]);

test("boş kayıtta ilk durak sıradaki, diğerleri açık", () => {
  const s = pathOf([], []);
  expect(statuses(s)).toEqual([
    ["french-press", "next"],
    ["espresso", "open"],
    ["latte", "open"],
  ]);
  expect(s.stops.map((x) => [x.chapterId, x.number])).toEqual([
    ["demleme", 1],
    ["espresso", 2],
    ["espresso", 3],
  ]);
  expect(s).toMatchObject({ passed: 0, total: 3, next: "french-press" });
  expect(s.chapters).toEqual([
    { id: "demleme", passed: 0, total: 1, isPassed: false },
    { id: "espresso", passed: 0, total: 2, isPassed: false },
  ]);
});

test("sıra dışı yapılan kahve sıradakini değiştirmez, ilerlemeye sayılır", () => {
  const s = pathOf([c("latte", 1)], []);
  expect(s.next).toBe("french-press");
  expect(s.passed).toBe(1);
});

test("atlanan durak geçilmiş sayılır, sıradaki ondan sonraki olur", () => {
  const s = pathOf([c("french-press", 1)], ["espresso"]);
  expect(statuses(s)).toEqual([
    ["french-press", "done"],
    ["espresso", "skipped"],
    ["latte", "next"],
  ]);
  expect(s).toMatchObject({ passed: 2, next: "latte" });
  expect(s.chapters[1]).toEqual({ id: "espresso", passed: 1, total: 2, isPassed: false });
});

test("hepsi atlanınca sıradaki yok, her bölüm geçildi", () => {
  const s = pathOf([], ["french-press", "espresso", "latte"]);
  expect(s).toMatchObject({ passed: 3, total: 3, next: null });
  expect(s.chapters.every((ch) => ch.isPassed)).toBe(true);
});

test("atlanıp sonra yapılan durak tamamlandı", () => {
  expect(statuses(pathOf([c("espresso", 1)], ["espresso"]))[1]).toEqual(["espresso", "done"]);
});

test("Yol'da olmayan atlama id'si sayılmaz", () => {
  expect(pathOf([], ["yok", "mocha"])).toMatchObject({ passed: 0, next: "french-press" });
});

test("aynı diziler için aynı nesne (ekranlar ortak sonucu okur)", () => {
  const completions = [c("latte", 1)];
  const skipped = ["espresso"];
  expect(pathOf(completions, skipped)).toBe(pathOf(completions, skipped));
  expect(pathOf(completions, [...skipped])).not.toBe(pathOf(completions, skipped));
});
