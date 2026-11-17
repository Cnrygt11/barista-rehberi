import { ANIMATION_TYPES } from "../types";
import type { AnimationSpec, SceneState } from "../types";
import { getPart, hasCubes, idleLoops, sceneAt } from "../timelines";
import { expectValidScene } from "./timeline-invariants";

const PROGRESS = [0, 0.25, 0.5, 0.75, 1];

const MOTION: Record<string, AnimationSpec> = {
  steam: { type: "steam", vessel: "cup", params: { base: ["espresso", "milk"] } },
  stir: { type: "stir", vessel: "glass", params: { base: ["espresso", "milk"] } },
  drizzle: { type: "drizzle", vessel: "cup", params: { liquid: "chocolate", base: ["milk"] } },
  press: { type: "press", vessel: "frenchPress", params: { base: ["brewedCoffee"] } },
  grind: { type: "grind", vessel: "grinder", params: { amount: 18 } },
  timer: { type: "timer", vessel: "v60", params: { base: ["brewedCoffee"] } },
  blend: { type: "blend", vessel: "blender", params: { base: ["milk", "ice"], result: "fruit", amount: 300 } },
  shake: { type: "shake", vessel: "shaker", params: { base: ["espresso", "milk", "ice"] } },
  whisk: { type: "whisk", vessel: "cup", params: { base: ["matcha"], foam: true } },
  squeeze: { type: "squeeze", vessel: "glass", params: { liquid: "lemonade", amount: 60, base: ["ice"] } },
};

const ALL: Record<string, AnimationSpec> = {
  pour: { type: "pour", vessel: "cup", params: { liquid: "milk", amount: 200, base: ["espresso"] } },
  extract: { type: "extract", vessel: "machine", params: { amount: 36 } },
  froth: { type: "froth", vessel: "pitcher", params: { amount: 200 } },
  bloom: { type: "bloom", vessel: "v60", params: { amount: 60 } },
  ice: { type: "ice", vessel: "glass", params: { base: ["espresso"] } },
  ...MOTION,
};

describe.each(Object.keys(MOTION))("%s geçerli sahne", (type) => {
  const spec = MOTION[type];
  test("ilerlemelerde geçerli, süre 2000–4000 ms, saf", () => {
    PROGRESS.forEach((p) => expectValidScene(sceneAt(spec, p, { timerSec: 240 })));
    const d = getPart(type)!.durationMs;
    expect(d).toBeGreaterThanOrEqual(2000);
    expect(d).toBeLessThanOrEqual(4000);
    expect(sceneAt(spec, 0.37)).toEqual(sceneAt(spec, 0.37));
  });
  test("aralık dışı ilerleme kırpılır, kap spec'ten gelir", () => {
    expect(sceneAt(spec, -2)).toEqual(sceneAt(spec, 0));
    expect(sceneAt(spec, 9)).toEqual(sceneAt(spec, 1));
    expect(sceneAt(spec, 0.5).vessel).toBe(spec.vessel);
  });
  test("idle katman eklemez ve yoğunluklar 0..1", () => {
    for (const t of [0, 0.7, 1.9, 5, 123.4]) {
      const idle = getPart(type)!.idle(spec, t);
      expect(idle).not.toHaveProperty("layers");
      for (const v of [idle.steam, idle.bubbles]) {
        if (v !== undefined) {
          expect(v).toBeGreaterThanOrEqual(0);
          expect(v).toBeLessThanOrEqual(1);
        }
      }
    }
  });
});

test("bütün tipler kayıtlı", () => {
  ANIMATION_TYPES.forEach((t) => expect(getPart(t)).not.toBeNull());
});

describe("blend", () => {
  const spec = MOTION.blend;
  test("başta taban katmanları, sonda tek sonuç katmanı ve sayaç ml", () => {
    expect(sceneAt(spec, 0).layers.map((l) => l.liquid)).toEqual(["milk"]); // buz katman değil küp
    const end = sceneAt(spec, 1);
    expect(end.layers.map((l) => l.liquid)).toEqual(["fruit"]);
    expect(end.counter).toEqual({ value: 300, unit: "ml" });
  });
  test("bıçak döner: spin artar", () => {
    expect(sceneAt(spec, 0).spin ?? 0).toBe(0);
    expect(sceneAt(spec, 0.5).spin!).toBeGreaterThan(sceneAt(spec, 0.25).spin!);
  });
  test("ortada katmanlar karışır", () => {
    expect(sceneAt(spec, 0.4).blend!).toBeGreaterThan(0);
  });
  test("boşta durağan", () => expect(idleLoops(spec)).toBe(false));
  // Sahne incelemesi: buz karışırken küp olarak görünür; sonda yok olsa da sahne küp çizer.
  test("tabanında buz olan blend küp çizer", () => {
    expect(sceneAt(spec, 0.3).cubes).toBeDefined();
    expect(hasCubes(spec)).toBe(true);
    expect(hasCubes(MOTION.whisk)).toBe(false);
  });
  // Sahne incelemesi: karışım bitince seviye bir anda zıplamaz.
  test("sonuç katmanına geçişte seviye zıplamaz, sonra tam seviyeye yükselir", () => {
    const top = (p: number) => {
      const layers = sceneAt(spec, p).layers;
      return layers[layers.length - 1].to;
    };
    expect(Math.abs(top(0.71) - top(0.69))).toBeLessThan(0.03);
    expect(top(1)).toBeCloseTo(0.6, 5);
  });
  test("sonucu verilmeyen blend çökmez (doğrulayıcı reddeder)", () => {
    const odd = { type: "blend", vessel: "blender", params: { base: ["milk"] } } as unknown as AnimationSpec;
    expect(sceneAt(odd, 1).layers).toHaveLength(1);
  });
});

describe("shake", () => {
  const spec = MOTION.shake;
  test("kap salınır: ortada tilt var, uçlarda yok", () => {
    expect(Math.abs(sceneAt(spec, 0.3).tilt!)).toBeGreaterThan(0.05);
    expect(sceneAt(spec, 0).tilt).toBeCloseTo(0, 5);
    expect(sceneAt(spec, 1).tilt).toBeCloseTo(0, 5);
  });
  test("sonda katmanlar karışık ve üstte köpük", () => {
    const end = sceneAt(spec, 1);
    expect(end.blend).toBe(1);
    expect(end.layers[end.layers.length - 1].liquid).toBe("foam");
  });
  test("boşta durağan", () => expect(idleLoops(spec)).toBe(false));
});

describe("whisk", () => {
  const spec = MOTION.whisk;
  test("tel döner, katmanlar karışır, foam'la üstte köpük kabarır", () => {
    expect(sceneAt(spec, 0.5).spin!).toBeGreaterThan(sceneAt(spec, 0.25).spin!);
    const end = sceneAt(spec, 1);
    expect(end.blend).toBe(1);
    expect(end.layers.map((l) => l.liquid)).toEqual(["matcha", "foam"]);
  });
  test("foam verilmezse köpük eklenmez", () => {
    const plain: AnimationSpec = { type: "whisk", vessel: "glass", params: { base: ["brewedCoffee", "foam"] } };
    expect(sceneAt(plain, 1).layers.map((l) => l.liquid)).toEqual(["brewedCoffee", "foam"]);
  });
  test("boşta durağan", () => expect(idleLoops(spec)).toBe(false));
});

describe("squeeze", () => {
  const spec = MOTION.squeeze;
  test("sıkacak iner kalkar; sıvı katmanı büyür, sayaç ml", () => {
    expect(sceneAt(spec, 0).piston ?? 0).toBeCloseTo(0, 5);
    expect(Math.max(...[0.1, 0.2, 0.3].map((p) => sceneAt(spec, p).piston!))).toBeGreaterThan(0.5);
    expect(sceneAt(spec, 1).piston).toBeCloseTo(0, 5);
    const end = sceneAt(spec, 1);
    expect(end.layers.map((l) => l.liquid)).toEqual(["lemonade"]); // buz küp olarak
    expect(end.counter).toEqual({ value: 60, unit: "ml" });
  });
  test("boşta durağan", () => expect(idleLoops(spec)).toBe(false));
});

describe("grind", () => {
  const spec = MOTION.grind;
  test("1'de alt hazne kahve tozuyla dolu, sayaç 18 g", () => {
    const end = sceneAt(spec, 1);
    expect(end.layers[end.layers.length - 1].liquid).toBe("grounds");
    expect(end.layers[end.layers.length - 1].to).toBeGreaterThan(0.5);
    expect(end.counter).toEqual({ value: 18, unit: "g" });
  });
  test("kol döner: spin artar; toz 0'da yok", () => {
    expect(sceneAt(spec, 0.25).spin!).toBeLessThan(sceneAt(spec, 0.75).spin!);
    expect(sceneAt(spec, 0).layers).toEqual([]);
  });
});

describe("press", () => {
  test("piston 0'da 0, 1'de 1, monoton", () => {
    const s = MOTION.press;
    expect(sceneAt(s, 0).piston).toBe(0);
    expect(sceneAt(s, 1).piston).toBe(1);
    expect(sceneAt(s, 0.3).piston!).toBeLessThanOrEqual(sceneAt(s, 0.6).piston!);
  });
});

describe("drizzle", () => {
  test("1'de tam çizgi, 0'da yok", () => {
    expect(sceneAt(MOTION.drizzle, 1).drizzle).toBe(1);
    expect(sceneAt(MOTION.drizzle, 0).drizzle).toBe(0);
  });
});

describe("stir", () => {
  test("kaşık açısı 0.5'te 0'dan farklı", () => {
    expect(Math.abs(sceneAt(MOTION.stir, 0.5).spoon!)).toBeGreaterThan(0.1);
  });
});

describe("stir katman yumuşaması", () => {
  const spec = MOTION.stir;
  test("blend 0'da 0, ortada ara, 1'de 1; idle 1 tutar", () => {
    expect(sceneAt(spec, 0).blend).toBe(0);
    const mid = sceneAt(spec, 0.5).blend!;
    expect(mid).toBeGreaterThan(0);
    expect(mid).toBeLessThan(1);
    expect(sceneAt(spec, 1).blend).toBe(1);
    expect(sceneAt(spec, 0.3).blend!).toBeLessThanOrEqual(sceneAt(spec, 0.6).blend!);
    for (const t of [0, 2, 50]) expect(getPart("stir")!.idle(spec, t).blend).toBe(1);
  });
});

describe("idle son değeri tutar (süreklilik boş değil)", () => {
  test("press, drizzle, grind idle son değeri döndürür", () => {
    expect(getPart("press")!.idle(MOTION.press, 4)).toEqual({ piston: 1 });
    expect(getPart("drizzle")!.idle(MOTION.drizzle, 4)).toEqual({ drizzle: 1 });
    expect(getPart("grind")!.idle(MOTION.grind, 4).spin).toBe(sceneAt(MOTION.grind, 1).spin);
  });
});

describe("steam", () => {
  test("1'de buhar > 0", () => {
    expect(sceneAt(MOTION.steam, 1).steam!).toBeGreaterThan(0);
  });
});

describe("timer", () => {
  const spec = MOTION.timer;
  test("halka progress'i izler, sayaç kalan saniye", () => {
    const s = sceneAt(spec, 0.25, { timerSec: 240 });
    expect(s.ring).toBe(0.25);
    expect(s.counter).toEqual({ value: 180, unit: "s" });
  });
  test("sayaç yukarı yuvarlanır, bitişte 0, kayan nokta sapması yok", () => {
    expect(sceneAt(spec, 1, { timerSec: 240 }).counter).toEqual({ value: 0, unit: "s" });
    expect(sceneAt(spec, 0, { timerSec: 240 }).counter!.value).toBe(240);
    expect(sceneAt(spec, 0.1, { timerSec: 240 }).counter!.value).toBe(216);
    expect(sceneAt(spec, 0.001, { timerSec: 90 }).counter!.value).toBe(90);
  });
  test("timerSec yoksa sayaç yok", () => {
    expect(sceneAt(spec, 0.5).counter).toBeUndefined();
  });
  test("idle halkayı değiştirmez", () => {
    expect(getPart("timer")!.idle(spec, 3)).not.toHaveProperty("ring");
  });
});

describe("timeline(1) ile idle(0) süreklidir", () => {
  const KEYS = ["steam", "bubbles", "spoon", "spin", "drizzle", "piston", "ring", "blend", "tilt"] as const;
  test.each(Object.keys(ALL))("%s: sürekli", (type) => {
    const part = getPart(type)!;
    const end: SceneState = sceneAt(ALL[type], 1, { timerSec: 240 });
    const idle = part.idle(ALL[type], 0);
    for (const k of KEYS) {
      if (idle[k] !== undefined) expect(end[k] ?? 0).toBeCloseTo(idle[k]!, 5);
    }
  });
  test("sıcak parçaların sonunda buhar idle'la aynı (pour sütle, froth, extract)", () => {
    for (const type of ["pour", "froth", "extract"]) {
      expect(sceneAt(ALL[type], 1).steam).toBeCloseTo(getPart(type)!.idle(ALL[type], 0).steam!, 5);
    }
  });
});
