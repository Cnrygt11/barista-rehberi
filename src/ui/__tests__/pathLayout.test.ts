import { HEADER_H, initialScrollY, LABEL_ABOVE, LABEL_BELOW, pathLayout } from "../pathLayout";

const stops = [
  { recipeId: "a", chapterId: "x", number: 1 },
  { recipeId: "b", chapterId: "y", number: 2 },
  { recipeId: "c", chapterId: "y", number: 3 },
];
const L = pathLayout(400, stops, ["x", "y"]);
const node = (id: string) => L.nodes.find((n) => n.recipeId === id)!;
const header = (id: string) => L.headers.find((h) => h.chapterId === id)!;

test("duraklar sırayla sola ve sağa", () => {
  expect(node("a").x).toBeLessThan(200);
  expect(node("b").x).toBeGreaterThan(200);
  expect(node("c").x).toBeLessThan(200);
});

test("1. durak en altta, sonrakiler yukarıda", () => {
  expect(node("a").y).toBeGreaterThan(node("b").y);
  expect(node("b").y).toBeGreaterThan(node("c").y);
  expect(L.height).toBeGreaterThan(node("a").y);
});

test("bölüm başlığı bölümün son durağının üstünde, bir önceki bölümün altında değil", () => {
  expect(header("y").y).toBeLessThan(node("c").y);
  expect(header("x").y).toBeLessThan(node("a").y);
  expect(header("x").y).toBeGreaterThan(node("b").y);
});

test("düğümler kenara taşmaz", () => {
  for (const n of L.nodes) {
    expect(n.x).toBeGreaterThan(0);
    expect(n.x).toBeLessThan(400);
  }
});

// İnceleme: açılışta sıradaki durak ekranın ortasına gelir; genişliğe bağlı değil (y genişlikten bağımsız).
describe("initialScrollY", () => {
  test("sıradaki düğüm ekranın ortasına", () =>
    expect(initialScrollY(pathLayout(0, stops, ["x", "y"]), "a", 140, 800)).toBe(140 + node("a").y - 400));

  test("üst sınırın altına inmez", () => expect(initialScrollY(L, "c", 0, 2000)).toBe(0));

  test("sıradaki yoksa kaydırma yok", () => expect(initialScrollY(L, null, 140, 800)).toBeNull());
});

// Telefonda: bölümün ilk durağının yazıları alttaki bölüm başlığının üstüne biniyordu.
describe("yazılar başlıklara binmez", () => {
  test("alttaki bölüm başlığı, üstteki bölümün ilk durağının yazılarının altında", () =>
    expect(header("x").y).toBeGreaterThanOrEqual(node("b").y + LABEL_BELOW));

  test("başlığın altındaki ilk düğüm başlığa binmez", () => {
    expect(node("c").y - LABEL_ABOVE).toBeGreaterThanOrEqual(header("y").y + HEADER_H);
    expect(node("a").y - LABEL_ABOVE).toBeGreaterThanOrEqual(header("x").y + HEADER_H);
  });

  test("en alttaki durağın yazıları içerikte kalır", () => expect(L.height).toBeGreaterThanOrEqual(node("a").y + LABEL_BELOW));
});
