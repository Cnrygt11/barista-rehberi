import { VESSEL_IDS } from "../types";
import { SCENE_H, SCENE_W, VESSELS, blendBand } from "../vessels";

const FRACTIONS = [0, 0.25, 0.5, 0.75, 1];

test("her kap için tanım var, fazlası yok", () => {
  expect(Object.keys(VESSELS).sort()).toEqual([...VESSEL_IDS].sort());
});

test.each(VESSEL_IDS)("%s tanımlı", (id) => {
  const v = VESSELS[id];
  expect(v.body).toMatch(/^M/);
  expect(v.interior).toMatch(/^M/);
});

test.each(VESSEL_IDS)("%s levelY dipte büyük, ağızda küçük", (id) => {
  expect(VESSELS[id].levelY(0)).toBeGreaterThan(VESSELS[id].levelY(1));
});

test.each(VESSEL_IDS)("%s levelY 0..240 içinde", (id) => {
  FRACTIONS.forEach((f) => {
    const y = VESSELS[id].levelY(f);
    expect(y).toBeGreaterThanOrEqual(0);
    expect(y).toBeLessThanOrEqual(SCENE_H);
  });
});

test.each(VESSEL_IDS)("%s iç alanı ve akış girişi sahnenin içinde", (id) => {
  const { inner, inlet, levelY } = VESSELS[id];
  expect(inner.left).toBeGreaterThan(0);
  expect(inner.right).toBeLessThan(SCENE_W);
  expect(inner.left).toBeLessThan(inner.right);
  expect(inlet.x).toBeGreaterThan(inner.left);
  expect(inlet.x).toBeLessThan(inner.right);
  expect(inlet.y).toBeCloseTo(levelY(1));
});

describe("blendBand", () => {
  const lower = { liquid: "espresso" as const, from: 0, to: 0.3 };
  const upper = { liquid: "milk" as const, from: 0.3, to: 0.6 };

  test("blend yokken ya da 0'da sınır keskin", () => {
    expect(blendBand(lower, upper, undefined)).toBe(0);
    expect(blendBand(lower, upper, 0)).toBe(0);
  });

  test("bant blend ile büyür", () => {
    expect(blendBand(lower, upper, 0.5)).toBeGreaterThan(0);
    expect(blendBand(lower, upper, 1)).toBeGreaterThan(blendBand(lower, upper, 0.5));
  });

  test("bant ince katmanın yarısını aşmaz", () => {
    const thin = { liquid: "crema" as const, from: 0.3, to: 0.34 };
    expect(blendBand(lower, thin, 1)).toBeLessThanOrEqual(0.02 + 1e-9);
  });
});
