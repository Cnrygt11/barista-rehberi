// Motorun metinle uyum için küçük kuralları (C grubu): sayaç birimi, sıcak/soğuk döküm,
// köpüğün altına döküm ve sayaçsız bekleme sahnesi.
import { getPart, sceneAt } from "../timelines";
import { counterUnit } from "../timelines/helpers";
import type { AnimationSpec } from "../types";

const PROGRESS = [0, 0.25, 0.5, 0.75, 1];
const maxSteam = (spec: AnimationSpec) =>
  Math.max(...PROGRESS.map((p) => sceneAt(spec, p).steam ?? 0), getPart(spec.type)!.idle(spec, 2).steam ?? 0);

describe("sayaç birimi", () => {
  test("öğütülmüş kahve dökümü gram, diğer dökümler ml", () => {
    const grounds: AnimationSpec = { type: "pour", vessel: "frenchPress", params: { liquid: "grounds", amount: 30 } };
    expect(counterUnit(grounds)).toBe("g");
    expect(sceneAt(grounds, 1).counter).toEqual({ value: 30, unit: "g" });
    expect(counterUnit({ type: "pour", vessel: "cup", params: { liquid: "water", amount: 1 } })).toBe("ml");
    expect(counterUnit({ type: "extract", vessel: "machine" })).toBe("g");
    expect(counterUnit({ type: "ice", vessel: "glass" })).toBeUndefined();
  });
});

describe("dökümde buhar", () => {
  test("sıcak sıvı buhar çizer", () => {
    expect(maxSteam({ type: "pour", vessel: "cup", params: { liquid: "milk", base: ["espresso"] } })).toBeGreaterThan(0);
  });
  test("tabanda buz varsa buhar yok", () => {
    expect(maxSteam({ type: "pour", vessel: "glass", params: { liquid: "milk", base: ["ice"] } })).toBe(0);
    expect(maxSteam({ type: "pour", vessel: "glass", params: { liquid: "espresso", base: ["ice", "milk"] } })).toBe(0);
  });
  test("cold: true buharı kapatır", () => {
    expect(maxSteam({ type: "pour", vessel: "cezve", params: { liquid: "water", cold: true } })).toBe(0);
  });
});

describe("köpüğün altına döküm (under)", () => {
  const spec: AnimationSpec = { type: "pour", vessel: "glass", params: { liquid: "espresso", amount: 36, base: ["milk", "foam"], under: true } };
  test("dökülen sıvı son taban katmanının altına girer, köpük üstte kalır", () => {
    expect(sceneAt(spec, 1).layers.map((l) => l.liquid)).toEqual(["milk", "espresso", "foam"]);
    expect(sceneAt(spec, 0).layers.map((l) => l.liquid)).toEqual(["milk", "foam"]);
  });
  test("katmanlar bitişik ve akış en üst yüzeye iner", () => {
    const s = sceneAt(spec, 0.5);
    for (let i = 1; i < s.layers.length; i++) expect(s.layers[i].from).toBeCloseTo(s.layers[i - 1].to, 10);
    expect(s.stream!.toY).toBeCloseTo(s.layers[s.layers.length - 1].to, 10);
  });
});

// Buz sıvı bandı gibi değil, içeceğin içinde duran küpler olarak çizilir.
describe("katmandaki buz küp olarak çizilir", () => {
  const overIce: AnimationSpec = { type: "pour", vessel: "glass", params: { liquid: "milk", amount: 150, base: ["ice"] } };

  test("buz katman değildir; sıvı dipten başlar, küpler bardağın içinde durur", () => {
    for (const p of PROGRESS) {
      const s = sceneAt(overIce, p);
      expect(s.layers.map((l) => l.liquid)).not.toContain("ice");
      if (s.layers.length > 0) expect(s.layers[0].from).toBe(0);
      expect(s.cubes).toHaveLength(4);
      for (const cube of s.cubes!) expect(cube.y).toBeLessThan(1);
    }
  });

  test("akış yeni yüzeye iner", () => {
    const s = sceneAt(overIce, 0.5);
    expect(s.stream!.toY).toBeCloseTo(s.layers[s.layers.length - 1].to, 10);
  });

  test("buzlu durağan sahne: küpler ve sıvı katmanları, buz bandı yok", () => {
    const still: AnimationSpec = { type: "timer", vessel: "glass", params: { base: ["ice", "milk", "espresso"], still: true } };
    const s = sceneAt(still, 1, {});
    expect(s.layers.map((l) => l.liquid)).toEqual(["milk", "espresso"]);
    expect(s.cubes).toHaveLength(4);
  });

  test("dinlenen küpler her karede yeniden oluşturulmaz", () => {
    expect(sceneAt(overIce, 0.3).cubes).toBe(sceneAt(overIce, 0.7).cubes);
  });

  test("buzsuz sahnede küp yok", () => {
    expect(sceneAt({ type: "pour", vessel: "cup", params: { liquid: "milk", base: ["espresso"] } }, 1).cubes).toBeUndefined();
  });
});

describe("sayaçsız bekleme (timer, timerSec yok)", () => {
  const wait: AnimationSpec = { type: "timer", vessel: "v60", params: { base: ["brewedCoffee"] } };
  test("halka ve sayaç yok, sahne durağan", () => {
    for (const p of PROGRESS) {
      const s = sceneAt(wait, p, {});
      expect(s.ring).toBeUndefined();
      expect(s.counter).toBeUndefined();
      expect(s).toEqual(sceneAt(wait, 1, {}));
    }
  });
  test("timerSec varsa halka ilerlemeyi izler", () => {
    expect(sceneAt(wait, 0.25, { timerSec: 60 }).ring).toBe(0.25);
  });
  test("boş taban boş kap çizer, taban verilmezse demlenmiş kahve", () => {
    expect(sceneAt({ type: "timer", vessel: "chemex", params: { base: [] } }, 1, {}).layers).toEqual([]);
    expect(sceneAt({ type: "timer", vessel: "frenchPress" }, 1, {}).layers.map((l) => l.liquid)).toEqual(["brewedCoffee"]);
  });
});
