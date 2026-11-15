import { pathLayout } from "../pathLayout";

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
