import type { Completion } from "../userState";
import { pathOf } from "../path";

// Test kataloğu: demleme [french-press], espresso [espresso, latte].
const c = (recipeId: string, at: number): Completion => ({ id: `${recipeId}-${at}`, recipeId, methodId: "x", at });
/** Sırası gelince (durak sıradakiyken) yapılan kahve: durağı tamamlar. */
const s = (recipeId: string, at: number): Completion => ({ ...c(recipeId, at), stop: true });
const statuses = (state: ReturnType<typeof pathOf>) => state.stops.map((x) => [x.recipeId, x.status]);

test("boş kayıtta ilk durak sıradaki, diğerleri açık", () => {
  const state = pathOf([], []);
  expect(statuses(state)).toEqual([
    ["french-press", "next"],
    ["espresso", "open"],
    ["latte", "open"],
  ]);
  expect(state.stops.map((x) => [x.chapterId, x.number])).toEqual([
    ["demleme", 1],
    ["espresso", 2],
    ["espresso", 3],
  ]);
  expect(state).toMatchObject({ passed: 0, total: 3, next: "french-press" });
  expect(state.chapters).toEqual([
    { id: "demleme", passed: 0, total: 1, isPassed: false },
    { id: "espresso", passed: 0, total: 2, isPassed: false },
  ]);
});

// Kullanıcı kararı: ilerideki bir durağın kahvesi Keşfet'ten yapılırsa o durak tamamlanmış sayılmaz.
test("sırası gelmeden yapılan kahve durağı tamamlamaz", () => {
  const state = pathOf([c("latte", 1)], []);
  expect(state.next).toBe("french-press");
  expect(state.passed).toBe(0);
  expect(statuses(state)[2]).toEqual(["latte", "open"]);
});

test("sırası gelince yapılan kahve durağı tamamlar", () => {
  const state = pathOf([s("french-press", 1)], []);
  expect(statuses(state)[0]).toEqual(["french-press", "done"]);
  expect(state).toMatchObject({ passed: 1, next: "espresso" });
});

test("önceden yapılmış kahvenin durağı, sırası gelince yeniden yapılınca tamamlanır", () => {
  const state = pathOf([c("espresso", 1), s("french-press", 2), s("espresso", 3)], []);
  expect(state).toMatchObject({ passed: 2, next: "latte" });
});

test("atlanan durak geçilmiş sayılır, sıradaki ondan sonraki olur", () => {
  const state = pathOf([s("french-press", 1)], ["espresso"]);
  expect(statuses(state)).toEqual([
    ["french-press", "done"],
    ["espresso", "skipped"],
    ["latte", "next"],
  ]);
  expect(state).toMatchObject({ passed: 2, next: "latte" });
  expect(state.chapters[1]).toEqual({ id: "espresso", passed: 1, total: 2, isPassed: false });
});

test("hepsi atlanınca sıradaki yok, her bölüm geçildi", () => {
  const state = pathOf([], ["french-press", "espresso", "latte"]);
  expect(state).toMatchObject({ passed: 3, total: 3, next: null });
  expect(state.chapters.every((ch) => ch.isPassed)).toBe(true);
});

test("atlanmış durağın kahvesi Keşfet'ten yapılırsa durak atlanmış kalır", () => {
  expect(statuses(pathOf([c("espresso", 1)], ["espresso"]))[1]).toEqual(["espresso", "skipped"]);
});

test("durağı tamamlayan kayıt varsa atlama işareti onu geri almaz", () => {
  expect(statuses(pathOf([s("french-press", 1), s("espresso", 2)], ["espresso"]))[1]).toEqual(["espresso", "done"]);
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
