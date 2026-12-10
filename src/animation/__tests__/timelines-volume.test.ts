// Sahne değişmezleri gerçek katalogdaki her adımda denetlenir; test kataloğu taklidi kapatılır.
jest.unmock("../../content/recipes");

import { RECIPES } from "../../content/recipes";
import { methodVariants } from "../../test-utils/variants";
import { ANIMATION_TYPES, COUNTER_UNIT, VESSEL_IDS } from "../types";
import type { AnimationSpec, SceneState } from "../types";
import { clamp01, counterAt, easeInOut, segment, stack } from "../timelines/helpers";
import { getPart, sceneAt } from "../timelines";
import { expectValidScene } from "./timeline-invariants";

const PROGRESS = [0, 0.25, 0.5, 0.75, 1];

const SPECS: Record<string, AnimationSpec> = {
  pour: { type: "pour", vessel: "cup", params: { liquid: "milk", amount: 200, base: ["espresso"] } },
  extract: { type: "extract", vessel: "machine", params: { amount: 36 } },
  froth: { type: "froth", vessel: "pitcher", params: { amount: 200 } },
  bloom: { type: "bloom", vessel: "v60", params: { amount: 60 } },
  ice: { type: "ice", vessel: "glass", params: { base: ["espresso"] } },
};

describe("yardımcılar", () => {
  test("clamp01 0..1 aralığına kırpar", () => {
    expect([clamp01(-1), clamp01(0.4), clamp01(2)]).toEqual([0, 0.4, 1]);
  });
  test("easeInOut uçlarda 0 ve 1, ortada 0.5, monoton", () => {
    expect(easeInOut(0)).toBeCloseTo(0, 10);
    expect(easeInOut(1)).toBeCloseTo(1, 10);
    expect(easeInOut(0.5)).toBeCloseTo(0.5, 10);
    expect(easeInOut(0.3)).toBeLessThan(easeInOut(0.7));
  });
  test("segment aralığı 0..1'e eşler", () => {
    expect(segment(0.1, 0.2, 0.6)).toBe(0);
    expect(segment(0.4, 0.2, 0.6)).toBeCloseTo(0.5, 10);
    expect(segment(0.9, 0.2, 0.6)).toBe(1);
  });
  test("stack katmanları alttan üste sıralar, sıfır kalınlığı atar", () => {
    expect(stack(["espresso", "milk"], [0.1, 0.2], { liquid: "foam", height: 0.3 })).toEqual([
      { liquid: "espresso", from: 0, to: 0.1 },
      { liquid: "milk", from: 0.1, to: expect.closeTo(0.3, 10) },
      { liquid: "foam", from: expect.closeTo(0.3, 10), to: expect.closeTo(0.6, 10) },
    ]);
    expect(stack(["espresso"], [0.2], { liquid: "milk", height: 0 })).toHaveLength(1);
  });
  test("stack toplamı 1'i aşmaz", () => {
    expectValidScene({ vessel: "cup", layers: stack(["water"], [0.8], { liquid: "milk", height: 0.9 }) });
  });
  test("counterAt amount yokken ve sayaçsız tipte undefined", () => {
    expect(counterAt({ type: "pour", vessel: "moka", params: { liquid: "grounds" } }, 1)).toBeUndefined();
    expect(counterAt({ type: "ice", vessel: "glass" }, 1)).toBeUndefined();
  });
});

describe("kayıt", () => {
  test("11 tipin hepsi kayıtlı", () => {
    for (const type of ANIMATION_TYPES) expect(getPart(type)).not.toBeNull();
  });
  test("bilinmeyen ve prototip adları null", () => {
    expect(getPart("dance")).toBeNull();
    expect(getPart("toString")).toBeNull();
  });
  test("her hacim parçasının süresi 2000–4000 ms", () => {
    for (const type of Object.keys(SPECS)) {
      const d = getPart(type)!.durationMs;
      expect(d).toBeGreaterThanOrEqual(2000);
      expect(d).toBeLessThanOrEqual(4000);
    }
  });
});

describe.each(Object.keys(SPECS))("%s", (type) => {
  const spec = SPECS[type];
  test("0 ve 1 ile birkaç ara değerde geçerli sahne", () => {
    PROGRESS.forEach((p) => expectValidScene(sceneAt(spec, p)));
  });
  test("aralık dışı ilerleme kırpılır", () => {
    expect(sceneAt(spec, -3)).toEqual(sceneAt(spec, 0));
    expect(sceneAt(spec, 7)).toEqual(sceneAt(spec, 1));
  });
  test("sahne kabı spec'ten gelir", () => {
    expect(sceneAt(spec, 0.5).vessel).toBe(spec.vessel);
  });
  test("idle hiçbir zaman katman sırasını bozmaz", () => {
    const part = getPart(type)!;
    for (const t of [0, 0.7, 1.9, 5, 123.4]) {
      const idle = part.idle(spec, t);
      expect(idle).not.toHaveProperty("layers");
      expect(idle).not.toHaveProperty("cubes");
      for (const v of [idle.steam, idle.bubbles]) {
        if (v !== undefined) {
          expect(v).toBeGreaterThanOrEqual(0);
          expect(v).toBeLessThanOrEqual(1);
        }
      }
      expectValidScene({ ...sceneAt(spec, 1), ...idle });
    }
  });
  test("zaman çizelgesi saf: aynı girdi aynı çıktı", () => {
    expect(sceneAt(spec, 0.37)).toEqual(sceneAt(spec, 0.37));
  });
});

describe("pour", () => {
  const latte = SPECS.pour;
  test("sayaç 1'de tam amount, 0'da 0", () => {
    expect(sceneAt(latte, 1).counter).toEqual({ value: 200, unit: "ml" });
    expect(sceneAt(latte, 0).counter).toEqual({ value: 0, unit: "ml" });
  });
  test("amount yoksa sayaç yok", () => {
    const moka: AnimationSpec = { type: "pour", vessel: "moka", params: { liquid: "grounds", base: ["water"] } };
    expect(sceneAt(moka, 1).counter).toBeUndefined();
  });
  test("base katmanları korunur, 1'de üstte süt", () => {
    for (const p of PROGRESS) expect(sceneAt(latte, p).layers[0].liquid).toBe("espresso");
    const end = sceneAt(latte, 1).layers;
    expect(end[end.length - 1].liquid).toBe("milk");
    expect(end[0].to).toBeCloseTo(0.25, 10);
    expect(end[end.length - 1].to).toBeCloseTo(0.8, 10);
  });
  test("base yoksa hedef katman tabandan başlar ve 0.55 olur", () => {
    const end = sceneAt({ type: "pour", vessel: "moka", params: { liquid: "water", amount: 150 } }, 1).layers;
    expect(end).toEqual([{ liquid: "water", from: 0, to: expect.closeTo(0.55, 10) }]);
  });
  test("birden çok base katmanı toplamda 0.25 tutar", () => {
    const end = sceneAt({ type: "pour", vessel: "cup", params: { liquid: "milk", base: ["espresso", "syrup"] } }, 1).layers;
    expect(end[1].to).toBeCloseTo(0.25, 10);
  });
  test("1'de akış yok, 0.5'te var ve yüzeye ulaşır", () => {
    expect(sceneAt(latte, 1).stream).toBeUndefined();
    const s = sceneAt(latte, 0.5);
    expect(s.stream).toBeDefined();
    expect(s.stream!.liquid).toBe("milk");
    expect(s.stream!.width).toBeGreaterThan(0);
    const top = s.layers[s.layers.length - 1].to;
    expect(s.stream!.toY).toBeCloseTo(top, 10);
    expect(s.stream!.fromY).toBeGreaterThan(1);
  });
  test("seviye zamanla yükselir", () => {
    const tops = PROGRESS.map((p) => {
      const l = sceneAt(latte, p).layers;
      return l[l.length - 1].to;
    });
    for (let i = 1; i < tops.length; i++) expect(tops[i]).toBeGreaterThanOrEqual(tops[i - 1]);
  });
});

describe("extract", () => {
  const spec = SPECS.extract;
  test("sayaç g", () => {
    expect(sceneAt(spec, 1).counter).toEqual({ value: 36, unit: "g" });
  });
  test("1'de üstte crema bandı, espresso 0.3'e ulaşır", () => {
    const end = sceneAt(spec, 1).layers;
    expect(end[end.length - 1].liquid).toBe("crema");
    expect(end[end.length - 1].to - end[end.length - 1].from).toBeCloseTo(0.05, 10);
    expect(end[0]).toMatchObject({ liquid: "espresso", from: 0 });
    expect(end[0].to).toBeCloseTo(0.3, 10);
  });
  test("akış var, 1'de yok", () => {
    expect(sceneAt(spec, 0.5).stream?.liquid).toBe("espresso");
    expect(sceneAt(spec, 1).stream).toBeUndefined();
  });
});

describe("froth", () => {
  const spec = SPECS.froth;
  test("köpük katmanı büyür", () => {
    const foamTop = (s: SceneState) => s.layers.find((l) => l.liquid === "foam")?.to ?? 0;
    const foamH = (s: SceneState) => {
      const f = s.layers.find((l) => l.liquid === "foam");
      return f ? f.to - f.from : 0;
    };
    expect(foamH(sceneAt(spec, 1))).toBeGreaterThan(foamH(sceneAt(spec, 0.25)));
    expect(foamH(sceneAt(spec, 1))).toBeCloseTo(0.25, 10);
    expect(foamTop(sceneAt(spec, 1))).toBeCloseTo(0.65, 10);
  });
  test("süt 0.4, sayaç ml, akış yok, kabarcık var", () => {
    const s = sceneAt(spec, 0.5);
    expect(s.layers[0]).toMatchObject({ liquid: "milk", from: 0, to: 0.4 });
    expect(s.stream).toBeUndefined();
    expect(s.bubbles).toBeGreaterThan(0);
    expect(sceneAt(spec, 1).counter).toEqual({ value: 200, unit: "ml" });
  });
});

describe("bloom", () => {
  const spec = SPECS.bloom;
  // V60 ve Chemex'te su terazide tartılır: sayaç g (tarif metni "30 g suyla").
  test("toz kabarır, üstünde su; V60'ta sayaç g; akış 0.85'ten sonra yok", () => {
    const end = sceneAt(spec, 1);
    expect(end.layers.map((l) => l.liquid)).toEqual(["grounds", "water"]);
    expect(end.counter).toEqual({ value: 60, unit: "g" });
    expect(end.stream).toBeUndefined();
    expect(sceneAt(spec, 0.5).stream?.liquid).toBe("water");
    expect(sceneAt(spec, 1).bubbles).toBeGreaterThan(0);
  });
});

describe("ice", () => {
  const spec = SPECS.ice;
  test("küpler 1'de kabın içinde", () => {
    const cubes = sceneAt(spec, 1).cubes!;
    expect(cubes.length).toBeGreaterThanOrEqual(3);
    for (const c of cubes) {
      expect(c.y).toBeLessThanOrEqual(1);
      expect(c.y).toBeGreaterThanOrEqual(0);
      expect(c.x).toBeGreaterThanOrEqual(0);
      expect(c.x).toBeLessThanOrEqual(1);
    }
  });
  test("küpler düşer: ortada yukarıdan, sonda aşağıda", () => {
    const first = (p: number) => sceneAt(spec, p).cubes![0].y;
    expect(first(0)).toBeGreaterThan(1);
    expect(first(1)).toBeLessThan(first(0.2));
  });
  test("sıvı 0.5'e yükselir, base yoksa su", () => {
    const top = (s: SceneState) => s.layers[s.layers.length - 1].to;
    expect(top(sceneAt(spec, 1))).toBeCloseTo(0.5, 10);
    expect(top(sceneAt(spec, 0))).toBeLessThan(top(sceneAt(spec, 1)));
    expect(sceneAt({ type: "ice", vessel: "glass" }, 1).layers[0].liquid).toBe("water");
  });
  test("sayaç yok", () => {
    expect(sceneAt(spec, 1).counter).toBeUndefined();
    expect(COUNTER_UNIT.ice).toBeUndefined();
  });
});

describe("hata durumları", () => {
  test("bilinmeyen tip boş sahne", () => {
    expect(sceneAt({ type: "dance", vessel: "cup" } as any, 1)).toEqual({ vessel: "cup", layers: [] });
  });
  test("bilinmeyen kap cup'a düşer", () => {
    expect(sceneAt({ type: "dance", vessel: "bucket" } as any, 1)).toEqual({ vessel: "cup", layers: [] });
    expect(sceneAt({ ...SPECS.pour, vessel: "bucket" } as any, 1).vessel).toBe("cup");
  });
  test("bilinen her kap korunur", () => {
    for (const v of VESSEL_IDS) expect(sceneAt({ type: "ice", vessel: v }, 1).vessel).toBe(v);
  });
});

describe("gerçek tarifler", () => {
  test("tariflerdeki hacim parçası adımları her ilerlemede geçerli", () => {
    let seen = 0;
    for (const recipe of RECIPES)
      for (const { method } of methodVariants(recipe))
        for (const step of method.steps) {
          const a = step.animation as AnimationSpec | undefined;
          if (!a || !(a.type in SPECS)) continue;
          seen++;
          PROGRESS.forEach((p) => expectValidScene(sceneAt(a, p, { timerSec: step.timerSec })));
        }
    expect(seen).toBeGreaterThanOrEqual(6);
  });
});
