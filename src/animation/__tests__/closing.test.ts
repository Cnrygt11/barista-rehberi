// Kapanış ekranı ("Yaptım!" sonrası) yapılan kahveyi gösterir; gerçek katalogla.
jest.unmock("../../content/recipes");

import { getRecipe, RECIPES } from "../../content/recipes";
import { closingScene } from "../closing";
import { sceneAt } from "../timelines";
import { expectValidScene } from "./timeline-invariants";

const scene = (recipeId: string, methodId: string) => {
  const method = getRecipe(recipeId)!.methods.find((m) => m.id === methodId)!;
  const spec = closingScene(method);
  return { spec, layers: sceneAt(spec, 1, {}).layers.map((l) => l.liquid), steam: sceneAt(spec, 1, {}).steam ?? 0 };
};

test.each([
  ["latte", "makine", "cup", ["espresso", "milk"]],
  ["cappuccino", "makine", "cup", ["espresso", "milk", "foam"]],
  ["turk-kahvesi", "cezve", "demitasse", ["brewedCoffee", "foam"]],
  ["caramel-macchiato", "makine", "glass", ["syrup", "milk", "espresso", "foam"]],
  ["espresso", "makine", "demitasse", ["espresso", "crema"]],
  ["espresso-con-panna", "moka", "demitasse", ["brewedCoffee", "foam"]],
  ["americano", "makine", "cup", ["water", "espresso", "crema"]],
  ["french-press", "press", "cup", ["brewedCoffee"]],
  ["v60", "v60", "cup", ["brewedCoffee"]],
])("%s/%s: %s içinde kendi katmanları, buharlı", (recipeId, methodId, vessel, layers) => {
  const s = scene(recipeId, methodId);
  expect(s.spec.vessel).toBe(vessel);
  expect(s.layers).toEqual(layers);
  expect(s.steam).toBeGreaterThan(0);
});

test.each([
  ["iced-latte", "makine", ["milk", "espresso"]],
  ["cold-brew", "soguk-demleme", ["brewedCoffee"]],
  ["frappe", "mikser", ["water", "foam"]], // köpük üstte
])("%s/%s: buzlu içecek bardakta, buz küpleriyle, buharsız ve durağan", (recipeId, methodId, layers) => {
  const s = scene(recipeId, methodId);
  expect(s.spec.vessel).toBe("glass");
  expect(s.layers).toEqual(layers);
  expect(sceneAt(s.spec, 1, {}).cubes).toHaveLength(4); // buz sıvı bandı değil, küp
  expect(s.steam).toBe(0);
  expect(sceneAt(s.spec, 0, {})).toEqual(sceneAt(s.spec, 1, {}));
});

// code-review: buzsuz soğuk içecekler (blenderdan soğuk döküm) buharsız ve durağan.
test.each([
  ["milkshake", "blender"],
  ["smoothie", "blender"],
  ["fruit-slush", "blender"],
])("%s/%s: buzsuz soğuk içecek bardakta, buharsız ve durağan", (recipeId, methodId) => {
  const s = scene(recipeId, methodId);
  expect(s.spec.vessel).toBe("glass");
  expect(s.steam).toBe(0);
  expect(sceneAt(s.spec, 0, {})).toEqual(sceneAt(s.spec, 1, {}));
});

test("her yöntemin kapanış sahnesi geçerli ve servis kabında", () => {
  for (const r of RECIPES) {
    for (const m of r.methods) {
      const spec = closingScene(m);
      expect([r.id, m.id, ["cup", "glass", "demitasse"].includes(spec.vessel)]).toEqual([r.id, m.id, true]);
      expectValidScene(sceneAt(spec, 1, {}));
    }
  }
});
