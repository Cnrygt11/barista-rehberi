import type { Badge } from "../../content/badges";
import { BADGES } from "../../content/badges";
import { BADGE_GROUPS, badgeGroup, earnedBadges } from "../badges";
import type { Completion } from "../userState";

const c = (recipeId: string, at: number): Completion => ({ id: `${recipeId}-${at}`, recipeId, methodId: "x", at });
/** Sırası gelince yapılan (durağı tamamlayan) kayıt. */
const s = (recipeId: string, at: number): Completion => ({ ...c(recipeId, at), stop: true });
const L = { tr: "x", en: "x" };
const at = (completions: Completion[], id: string) =>
  earnedBadges(completions).find((s) => s.badge.id === id)!.earnedAt;

test("on beş rozet, spec sırasıyla (bölüm rozetleri Yol rozetlerinden önce)", () => {
  expect(BADGES.map((b) => b.id)).toEqual([
    "ilk-fincan",
    "kasif",
    "gezgin",
    "koleksiyoncu",
    "soguk-ustasi",
    "demleme-kasifi",
    "sutlu-severler",
    "sabah-rutini",
    "bolum-demleme",
    "bolum-elle",
    "bolum-espresso",
    "bolum-sut",
    "bolum-birlestirme",
    "yolun-yarisi",
    "yol-tamam",
  ]);
});

test("first: ilk kaydın zamanı, boşta null", () => {
  expect(at([c("latte", 7)], "ilk-fincan")).toBe(7);
  expect(at([], "ilk-fincan")).toBeNull();
});

test("distinct: farklı kahve sayısına ulaşılan an", () => {
  const two: Badge = { id: "iki", name: L, description: L, icon: "cafe-outline", rule: { kind: "distinct", category: "kahve", count: 2 } };
  const [status] = earnedBadges([c("latte", 1), c("latte", 2), c("espresso", 3)], [two]);
  expect(status.earnedAt).toBe(3);
});

test("gezgin şimdilik kazanılamaz", () => {
  expect(at([c("latte", 1), c("espresso", 2), c("french-press", 3)], "gezgin")).toBeNull();
});

test("all: tüm katalog", () => {
  expect(at([c("french-press", 1), c("espresso", 2), c("latte", 3)], "koleksiyoncu")).toBe(3);
  expect(at([c("french-press", 1), c("latte", 3)], "koleksiyoncu")).toBeNull();
});

test("kahve rozetleri kahve dışı içeceği saymaz", () => {
  expect(at([c("sicak-cikolata", 1)], "ilk-fincan")).toBeNull();
  expect(at([c("sicak-cikolata", 1), c("latte", 2)], "ilk-fincan")).toBe(2);
  // Koleksiyoncu fixture'ın 3 kahvesiyle kazanılır; sıcak çikolata gerekmez.
  expect(at([c("french-press", 1), c("espresso", 2), c("latte", 3)], "koleksiyoncu")).toBe(3);
  const fiveCocoa = [1, 2, 3, 4, 5].map((n) => c("sicak-cikolata", n));
  expect(at(fiveCocoa, "sabah-rutini")).toBeNull();
});

test("diğer kategorisinin kuralı yalnızca diğer içecekleri sayar", () => {
  const first: Badge = { id: "ilk-diger", name: L, description: L, icon: "cafe-outline", rule: { kind: "first", category: "diger" } };
  const [status] = earnedBadges([c("latte", 1), c("sicak-cikolata", 2)], [first]);
  expect(status.earnedAt).toBe(2);
});

test("kayda dondurulmuş kahve rozeti kahve dışı kayıtta da kazanılmış kalır", () => {
  expect(at([{ ...c("sicak-cikolata", 4), badges: ["ilk-fincan"] }], "ilk-fincan")).toBe(4);
});

test("tag: etiketli tümü", () => {
  expect(at([c("latte", 4)], "sutlu-severler")).toBe(4);
});

test("tag: etiketli tarif yoksa kazanılmaz", () => {
  expect(at([c("latte", 1), c("espresso", 2), c("french-press", 3)], "soguk-ustasi")).toBeNull();
});

test("same: aynı kahvenin 5. kaydı", () => {
  const five = [1, 2, 3, 4, 5].map((t) => c("latte", t));
  expect(at(five, "sabah-rutini")).toBe(5);
  expect(at([1, 2, 3, 4].map((t) => c("latte", t)).concat(c("espresso", 5)), "sabah-rutini")).toBeNull();
});

test("path: yarısı yukarı yuvarlanır, tamamı", () => {
  expect(at([s("latte", 1), s("french-press", 2)], "yolun-yarisi")).toBe(2);
  expect(at([s("latte", 1)], "yolun-yarisi")).toBeNull();
  expect(at([s("latte", 1), s("french-press", 2), s("espresso", 3)], "yol-tamam")).toBe(3);
});

test("path: kural kendi yolunun duraklarını sayar", () => {
  const counter: Badge = { id: "tezgah-tamam", name: L, description: L, icon: "trophy-outline", rule: { kind: "path", pathId: "tezgah", fraction: 1 } };
  const done = [s("french-press", 1), s("espresso", 2), s("latte", 3)];
  expect(earnedBadges(done, [counter])[0].earnedAt).toBeNull();
  expect(earnedBadges([...done, s("sicak-cikolata", 4)], [counter])[0].earnedAt).toBe(4);
  // Kahve Yolu'nun "tamam" rozeti Tezgâh durağını saymaz.
  expect(at([s("sicak-cikolata", 1)], "yol-tamam")).toBeNull();
});

test("path: sırası gelmeden yapılan kahve Yol rozetine sayılmaz", () => {
  expect(at([c("latte", 1), s("french-press", 2)], "yolun-yarisi")).toBeNull();
});

test("sırasız girdi: en erken kayıt", () => {
  expect(at([c("latte", 9), c("latte", 2)], "ilk-fincan")).toBe(2);
});

// Barista Yolu bölüm rozeti: bölümün bütün kahveleri yapılınca (test kataloğu: espresso bölümü = espresso, latte).
describe("chapter", () => {
  test("bölümün bütün kahveleri yapılınca, son kahvenin anında", () =>
    expect(at([s("espresso", 1), s("latte", 5)], "bolum-espresso")).toBe(5));

  test("bir kahve eksikse kazanılmaz", () => expect(at([s("espresso", 1)], "bolum-espresso")).toBeNull());

  test("tek duraklı bölüm", () => expect(at([s("french-press", 3)], "bolum-demleme")).toBe(3));

  test("test kataloğunda olmayan bölüm kazanılmaz", () =>
    expect(at([s("espresso", 1), s("latte", 2), s("french-press", 3)], "bolum-sut")).toBeNull());

  // Kullanıcı kararı: sırası gelmeden (Keşfet'ten) yapılan kahve durağı tamamlamaz; rozet de Yol'u izler.
  test("sırası gelmeden yapılan kahve bölüm rozetine sayılmaz", () =>
    expect(at([s("espresso", 1), c("latte", 5)], "bolum-espresso")).toBeNull());
});

test("atlanan duraktan rozet gelmez: hiçbir kahve yapılmadan Yol ve bölüm rozeti yok", () => {
  const earned = earnedBadges([]).filter((s) => s.earnedAt !== null);
  expect(earned).toEqual([]);
});

test("rozet grupları: kategori, yol ve bölüm", () => {
  const find = (id: string) => BADGES.find((b) => b.id === id)!;
  expect(BADGE_GROUPS).toEqual(["kahve", "diger", "yol-kahve", "yol-tezgah"]);
  expect(badgeGroup(find("ilk-fincan"))).toBe("kahve");
  expect(badgeGroup(find("yol-tamam"))).toBe("yol-kahve");
  expect(badgeGroup(find("bolum-demleme"))).toBe("yol-kahve");
  const other: Badge = { id: "d", name: L, description: L, icon: "cafe-outline", rule: { kind: "all", category: "diger" } };
  const counter: Badge = { id: "t", name: L, description: L, icon: "cafe-outline", rule: { kind: "chapter", chapterId: "sutlu-sicaklar" } };
  expect(badgeGroup(other)).toBe("diger");
  expect(badgeGroup(counter)).toBe("yol-tezgah");
});
