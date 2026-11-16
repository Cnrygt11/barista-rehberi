import {
  HEADER_H,
  initialScrollY,
  inPathWindow,
  LABEL_ABOVE,
  LABEL_BELOW,
  pathLayout,
  pathTiles,
  pathWindow,
  TILE_H,
  WINDOW_MARGIN,
} from "../pathLayout";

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

test("1. durak en üstte, sonrakiler aşağıda", () => {
  expect(node("a").y).toBeLessThan(node("b").y);
  expect(node("b").y).toBeLessThan(node("c").y);
  expect(L.height).toBeGreaterThan(node("c").y);
});

test("bölüm başlığı bölümün ilk durağının üstünde, bir önceki bölümün altında", () => {
  expect(header("x").y).toBeLessThan(node("a").y);
  expect(header("y").y).toBeLessThan(node("b").y);
  expect(header("y").y).toBeGreaterThan(node("a").y);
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
    expect(initialScrollY(pathLayout(0, stops, ["x", "y"]), "c", 140, 800)).toBe(140 + node("c").y - 400));

  test("üst sınırın altına inmez", () => expect(initialScrollY(L, "a", 0, 2000)).toBe(0));

  test("sıradaki yoksa kaydırma yok", () => expect(initialScrollY(L, null, 140, 800)).toBeNull());
});

// Telefonda: bölümün en alttaki durağının yazıları alttaki bölüm başlığının üstüne biniyordu.
describe("yazılar başlıklara binmez", () => {
  test("alttaki bölüm başlığı, üstteki bölümün son durağının yazılarının altında", () =>
    expect(header("y").y).toBeGreaterThanOrEqual(node("a").y + LABEL_BELOW));

  test("başlığın altındaki ilk düğüm başlığa binmez", () => {
    expect(node("b").y - LABEL_ABOVE).toBeGreaterThanOrEqual(header("y").y + HEADER_H);
    expect(node("a").y - LABEL_ABOVE).toBeGreaterThanOrEqual(header("x").y + HEADER_H);
  });

  test("en alttaki durağın yazıları içerikte kalır", () => expect(L.height).toBeGreaterThanOrEqual(node("c").y + LABEL_BELOW));
});

// Telefonda (--no-dev): bütün yol boyunda tek tuval çizilmiyordu. Yalnızca ekrana yakın kısım kurulur.
describe("pencere", () => {
  test("ekranı ve iki yanında pay bırakacak kadarını kapsar", () => {
    const w = pathWindow(1000, 800);
    expect(w.top).toBeLessThanOrEqual(600 - WINDOW_MARGIN);
    expect(w.bottom).toBeGreaterThanOrEqual(1400 + WINDOW_MARGIN);
  });

  test("küçük kaydırmada değişmez (adım adım ilerler)", () => expect(pathWindow(1010, 800)).toEqual(pathWindow(1000, 800)));

  test("uzağa kaydırınca ilerler", () => expect(pathWindow(3000, 800).top).toBeGreaterThanOrEqual(pathWindow(1000, 800).bottom));

  test("penceredeki ve dışındaki aralık", () => {
    const w = { top: 400, bottom: 1200 };
    expect(inPathWindow(w, 300, 450)).toBe(true);
    expect(inPathWindow(w, 1100, 1300)).toBe(true);
    expect(inPathWindow(w, 100, 400)).toBe(false);
    expect(inPathWindow(w, 1200, 1300)).toBe(false);
  });
});

describe("çizgi parçaları", () => {
  test("pencereyi boşluksuz kaplar, hiçbiri TILE_H'den yüksek değil", () => {
    const tiles = pathTiles({ top: 400, bottom: 1600 }, 5000);
    expect(tiles[0].top).toBe(400);
    for (let i = 1; i < tiles.length; i++) expect(tiles[i].top).toBe(tiles[i - 1].top + tiles[i - 1].height);
    const last = tiles[tiles.length - 1];
    expect(last.top + last.height).toBe(1600);
    for (const t of tiles) expect(t.height).toBeLessThanOrEqual(TILE_H);
  });

  test("yolun dışına taşmaz", () => {
    const tiles = pathTiles({ top: -400, bottom: 1200 }, 900);
    expect(tiles[0].top).toBe(0);
    const last = tiles[tiles.length - 1];
    expect(last.top + last.height).toBe(900);
  });

  test("pencere yolun dışındaysa parça yok", () => expect(pathTiles({ top: 1200, bottom: 2000 }, 900)).toEqual([]));
});
