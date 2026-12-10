import { LIQUID_IDS, VESSEL_IDS } from "../types";
import { MACHINE_SPOUT_Y, RING_R, SCENE_H, SCENE_W, VESSELS, blendBand, streamSource } from "../vessels";

const FRACTIONS = [0, 0.25, 0.5, 0.75, 1];

test("katalog genişlemesinin kapları ve sıvıları tanımlı", () => {
  for (const id of ["blender", "shaker", "pot", "dripper"]) expect(VESSEL_IDS).toContain(id);
  for (const id of ["matcha", "tea", "fruit", "lemonade"]) expect(LIQUID_IDS).toContain(id);
});

// Sahne incelemesi: çalkalanan shaker kapalıdır; kapak ağzın üstünde, tezgâhta kapak yok.
test("shaker'ın kapağı ağzın üstünde", () => {
  const v = VESSELS.shaker;
  expect(v.lid).toBeDefined();
  const lid = bbox(v.lid!);
  expect(lid.bottom).toBeLessThanOrEqual(v.inlet.y + 1);
  expect(lid.left).toBeGreaterThanOrEqual(v.inner.left - 12);
  expect(lid.right).toBeLessThanOrEqual(v.inner.right + 12);
  expect(bbox(v.body).right).toBeLessThanOrEqual(v.inner.right + 12);
});

// code-review: dökme gibi başka adımlarda da blender'ın bıçağı görünür (kaba bağlı, tipe değil).
test("blender bıçağı kabın parçası", () => expect(VESSELS.blender.accessory).toBe("blades"));

// Sahne incelemesi: ölçek çizgileri filtre makinesinin gövdesine binmez.
test("filtre makinesinde ölçek gövdenin solunda", () => {
  expect(VESSELS.dripper.scaleX).toBeLessThan(bbox(VESSELS.dripper.body).left);
});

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

/** SVG yolunun kaba sınır kutusu (M/L/Q/C noktaları; yaylarda yarıçap payı). */
function bbox(d: string) {
  const tokens = d.match(/[MLQCAZ]|-?\d+(?:\.\d+)?/g) ?? [];
  const xs: number[] = [];
  const ys: number[] = [];
  let i = 0;
  while (i < tokens.length) {
    const cmd = tokens[i++];
    const arity = { M: 2, L: 2, Q: 4, C: 6, A: 7, Z: 0 }[cmd as "M"] ?? 0;
    const args = tokens.slice(i, i + arity).map(Number);
    i += arity;
    if (cmd === "A") {
      xs.push(args[5] - args[0], args[5] + args[0]);
      ys.push(args[6] - args[1], args[6] + args[1]);
    } else for (let k = 0; k < args.length; k += 2) { xs.push(args[k]); ys.push(args[k + 1]); }
  }
  return { left: Math.min(...xs), right: Math.max(...xs), top: Math.min(...ys), bottom: Math.max(...ys) };
}

const apart = (a: ReturnType<typeof bbox>, b: ReturnType<typeof bbox>) =>
  a.right < b.left || b.right < a.left || a.bottom < b.top || b.bottom < a.top;

test.each(VESSEL_IDS)("%s zamanlayıcı halkası kaba ve parçalarına binmez", (id) => {
  const v = VESSELS[id];
  const pad = RING_R + 4; // yarıçap + yarım çizgi kalınlığı + boşluk
  const ring = { left: v.ring.x - pad, right: v.ring.x + pad, top: v.ring.y - pad, bottom: v.ring.y + pad };
  expect(ring.left).toBeGreaterThanOrEqual(0);
  expect(ring.right).toBeLessThanOrEqual(SCENE_W);
  expect(ring.top).toBeGreaterThanOrEqual(0);
  expect(apart(ring, bbox(v.body))).toBe(true);
  if (v.cover) expect(apart(ring, bbox(v.cover))).toBe(true);
});

describe("streamSource", () => {
  test.each(VESSEL_IDS)("%s dökmede sürahi, ağız kabın hemen üstünde", (id) => {
    const v = VESSELS[id];
    const src = streamSource("pour", v);
    expect(src).not.toBeNull();
    expect(src!.spout.x).toBe(v.inlet.x);
    if (v.accessory === "machineHead") {
      expect(src!.spout.y).toBe(MACHINE_SPOUT_Y);
    } else {
      expect(src!.shape).toMatch(/^M/);
      const gap = v.inlet.y - src!.spout.y;
      expect(gap).toBeGreaterThanOrEqual(8);
      expect(gap).toBeLessThanOrEqual(15);
      // kaynak sahnenin içinde ve ağzın üstünde
      const b = bbox(src!.shape!);
      expect(b.left).toBeGreaterThanOrEqual(0);
      expect(b.top).toBeGreaterThanOrEqual(0);
      expect(b.bottom).toBeLessThanOrEqual(v.inlet.y);
    }
  });

  test("bloomda su ısıtıcısı, sürahiden farklı", () => {
    const v = VESSELS.v60;
    expect(streamSource("bloom", v)!.shape).toMatch(/^M/);
    expect(streamSource("bloom", v)!.shape).not.toBe(streamSource("pour", v)!.shape);
  });

  test("makinede demleme ağzı başlıktadır, ayrı şekil yok", () => {
    const src = streamSource("extract", VESSELS.machine)!;
    expect(src.spout.y).toBe(MACHINE_SPOUT_Y);
    expect(src.shape).toBeUndefined();
  });

  test("akışsız tiplerde kaynak yok", () => {
    expect(streamSource("stir", VESSELS.cup)).toBeNull();
    expect(streamSource("timer", VESSELS.cup)).toBeNull();
  });
});
