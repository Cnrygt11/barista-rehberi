import type { Completion } from "../userState";
import { pathIdOf, pathOf, pathStops } from "../path";

// Test kataloğu: Kahve Yolu demleme [french-press], espresso [espresso, latte]; Tezgâh Yolu sutlu-sicaklar [sicak-cikolata].
const c = (recipeId: string, at: number): Completion => ({ id: `${recipeId}-${at}`, recipeId, methodId: "x", at });
/** Sırası gelince (durak sıradakiyken) yapılan kahve: durağı tamamlar. */
const s = (recipeId: string, at: number): Completion => ({ ...c(recipeId, at), stop: true });
const statuses = (state: ReturnType<typeof pathOf>) => state.stops.map((x) => [x.recipeId, x.status]);

test("boş kayıtta ilk durak sıradaki, diğerleri açık", () => {
  const state = pathOf("kahve", [], []);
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
  const state = pathOf("kahve", [c("latte", 1)], []);
  expect(state.next).toBe("french-press");
  expect(state.passed).toBe(0);
  expect(statuses(state)[2]).toEqual(["latte", "open"]);
});

test("sırası gelince yapılan kahve durağı tamamlar", () => {
  const state = pathOf("kahve", [s("french-press", 1)], []);
  expect(statuses(state)[0]).toEqual(["french-press", "done"]);
  expect(state).toMatchObject({ passed: 1, next: "espresso" });
});

test("önceden yapılmış kahvenin durağı, sırası gelince yeniden yapılınca tamamlanır", () => {
  const state = pathOf("kahve", [c("espresso", 1), s("french-press", 2), s("espresso", 3)], []);
  expect(state).toMatchObject({ passed: 2, next: "latte" });
});

test("atlanan durak geçilmiş sayılır, sıradaki ondan sonraki olur", () => {
  const state = pathOf("kahve", [s("french-press", 1)], ["espresso"]);
  expect(statuses(state)).toEqual([
    ["french-press", "done"],
    ["espresso", "skipped"],
    ["latte", "next"],
  ]);
  expect(state).toMatchObject({ passed: 2, next: "latte" });
  expect(state.chapters[1]).toEqual({ id: "espresso", passed: 1, total: 2, isPassed: false });
});

test("hepsi atlanınca sıradaki yok, her bölüm geçildi", () => {
  const state = pathOf("kahve", [], ["french-press", "espresso", "latte"]);
  expect(state).toMatchObject({ passed: 3, total: 3, next: null });
  expect(state.chapters.every((ch) => ch.isPassed)).toBe(true);
});

test("atlanmış durağın kahvesi Keşfet'ten yapılırsa durak atlanmış kalır", () => {
  expect(statuses(pathOf("kahve", [c("espresso", 1)], ["espresso"]))[1]).toEqual(["espresso", "skipped"]);
});

test("durağı tamamlayan kayıt varsa atlama işareti onu geri almaz", () => {
  expect(statuses(pathOf("kahve", [s("french-press", 1), s("espresso", 2)], ["espresso"]))[1]).toEqual(["espresso", "done"]);
});

test("Yol'da olmayan atlama id'si sayılmaz", () => {
  expect(pathOf("kahve", [], ["yok", "mocha"])).toMatchObject({ passed: 0, next: "french-press" });
});

test("aynı diziler için aynı nesne (ekranlar ortak sonucu okur)", () => {
  const completions = [c("latte", 1)];
  const skipped = ["espresso"];
  expect(pathOf("kahve", completions, skipped)).toBe(pathOf("kahve", completions, skipped));
  expect(pathOf("kahve", completions, [...skipped])).not.toBe(pathOf("kahve", completions, skipped));
});

describe("iki yol", () => {
  test("Tezgâh Yolu kendi duraklarıyla başlar", () => {
    const state = pathOf("tezgah", [], []);
    expect(statuses(state)).toEqual([["sicak-cikolata", "next"]]);
    expect(state.stops[0]).toMatchObject({ chapterId: "sutlu-sicaklar", number: 1 });
    expect(state).toMatchObject({ passed: 0, total: 1, next: "sicak-cikolata" });
  });

  test("Kahve Yolu kaydı Tezgâh Yolu'nu etkilemez", () => {
    expect(pathOf("tezgah", [s("french-press", 1)], []).passed).toBe(0);
    expect(pathOf("kahve", [s("french-press", 1)], []).passed).toBe(1);
  });

  test("yollar bağımsız: Kahve Yolu bitmeden Tezgâh durağı tamamlanır", () => {
    const state = pathOf("tezgah", [s("sicak-cikolata", 1)], []);
    expect(state).toMatchObject({ passed: 1, next: null });
    expect(pathOf("kahve", [s("sicak-cikolata", 1)], []).passed).toBe(0);
  });

  test("v7'den gelen stop'lu kahve kaydı Kahve Yolu'nu tamamlamaya devam eder", () => {
    expect(statuses(pathOf("kahve", [s("french-press", 1)], []))[0]).toEqual(["french-press", "done"]);
  });

  test("pathIdOf ve pathStops", () => {
    expect(pathIdOf("latte")).toBe("kahve");
    expect(pathIdOf("sicak-cikolata")).toBe("tezgah");
    expect(pathIdOf("mocha")).toBeUndefined();
    expect(pathStops("kahve")).toEqual(["french-press", "espresso", "latte"]);
    expect(pathStops("tezgah")).toEqual(["sicak-cikolata"]);
  });

  test("önbellek yol başına ayrı", () => {
    const completions = [c("latte", 1)];
    const skipped: string[] = [];
    expect(pathOf("tezgah", completions, skipped)).toBe(pathOf("tezgah", completions, skipped));
    expect(pathOf("tezgah", completions, skipped)).not.toBe(pathOf("kahve", completions, skipped));
  });
});
