// Bazı ölçüler yalnızca adım metninden okunur (bardak boyu, demleme suyu). Metin değişip
// ayrıştırma sessizce bozulmasın diye gerçek katalogdaki değerler burada sabitlenir.
jest.unmock("../../content/recipes");

import { RECIPES } from "../../content/recipes";
import { methodVariants } from "../../test-utils/variants";
import { measurements } from "../measurements";
import type { LiquidId } from "../types";

const VARIANTS = RECIPES.flatMap(methodVariants);
const recipeOf = (where: string) => where.split("/")[0];

// Kaynak: tarif-kaynaklari.md (bardak boyları adım metinlerinde yazılı).
const GLASS: Record<string, number> = {
  "iced-americano": 350,
  "iced-latte": 400,
  "iced-mocha": 400,
  "shaken-espresso": 350,
  "iced-cappuccino": 350,
  "iced-chai-latte": 350,
  "iced-matcha-latte": 350,
};
const DEFAULT_GLASS = 300;

test.each(VARIANTS.map((v) => [v.where, v] as const))("%s bardak boyu metindekiyle aynı", (_, { where, method }) => {
  expect(measurements(method.steps)[0].glassCapacity).toBe(GLASS[recipeOf(where)] ?? DEFAULT_GLASS);
});

test("bardak boyu yazan her adım ayrıştırılır", () => {
  for (const { where, method } of VARIANTS)
    method.steps.forEach(({ animation, text }) => {
      const size = text.tr.match(/(\d+)\s*ml['’]l[iıüu]k/);
      if (animation.vessel === "glass" && size)
        expect([where, measurements(method.steps)[0].glassCapacity]).toEqual([where, Number(size[1])]);
    });
});

test("buzlu çayda demleme suyu metinden 150 ml okunur", () => {
  const tea = VARIANTS.filter(({ where }) => recipeOf(where) === "iced-tea");
  expect(tea.length).toBeGreaterThan(0);
  for (const { where, method } of tea) {
    const v = measurements(method.steps);
    const i = method.steps.findIndex(
      ({ animation, text }) => animation.type === "timer" && animation.params?.base?.length === 1 && /150\s*ml/.test(text.tr),
    );
    expect([where, i]).not.toEqual([where, -1]);
    const { base } = (method.steps[i].animation.params ?? {}) as { base?: LiquidId[] };
    const id = base![0];
    expect([where, v[i][id]]).toEqual([where, 150]);
  }
});
