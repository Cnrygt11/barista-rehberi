jest.unmock("../../content/recipes");
import { matchFont, Skia } from "@shopify/react-native-skia";
import { RECIPES } from "../../content/recipes";
import { methodVariants } from "../../test-utils/variants";
import { PALETTES } from "../../theme/palette";
import { tr } from "../../strings/tr";
import { artwork, draw } from "../scene/illustration";
import { cubePose, frame, measurements, planScene } from "../measurements";

const methods = RECIPES.flatMap(methodVariants);
const font = matchFont({ fontSize: 12 });

// Replay canvas transforms so tool handles, tips and wheels stay inside the card.
function checkBounds() {
  const original = Skia.PictureRecorder;
  return jest.spyOn(Skia, "PictureRecorder").mockImplementation(() => {
    const recorder = original();
    const begin = recorder.beginRecording;
    recorder.beginRecording = (bounds) => {
      const canvas = begin(bounds);
      if (bounds?.width !== 320) return canvas;
      // Wood grain intentionally bleeds past the edge of the background picture.
      let foreground = false;
      let matrix = [1, 0, 0, 1, 0, 0];
      const stack: number[][] = [];
      return new Proxy(canvas, {
        get(target, key) {
          return (...args: number[]) => {
            const [a, b, c, d, x, y] = matrix;
            const [u, v] = args;
            if (key === "save") stack.push(matrix);
            if (key === "restore") matrix = stack.pop()!;
            if (key === "translate") matrix = [a, b, c, d, x + a * u + c * v, y + b * u + d * v];
            if (key === "scale") matrix = [a * u, b * u, c * v, d * v, x, y];
            if (key === "rotate") {
              const s = Math.sin((u * Math.PI) / 180),
                k = Math.cos((u * Math.PI) / 180);
              matrix = [a * k + c * s, b * k + d * s, c * k - a * s, d * k - b * s, x, y];
            }
            if (key === "drawPicture") foreground = true;
            if (foreground && (key === "drawRRect" || key === "drawOval")) {
              const rect = u as unknown as { x: number; y: number; width: number; height: number };
              for (const i of [rect.x, rect.x + rect.width])
                for (const j of [rect.y, rect.y + rect.height]) {
                  const left = a * i + c * j + x,
                    top = b * i + d * j + y;
                  if (!(left >= -0.01 && left <= 320.01 && top >= -0.01 && top <= 240.01))
                    throw Error("Kadraj dışında " + left + ", " + top);
                }
            }
            return Reflect.get(target, key)(...args);
          };
        },
      });
    };
    return recorder;
  });
}

test("hareketli araçlar bütün sahne tiplerinde kadrajda kalır", () => {
  const spy = checkBounds();
  try {
    const seen = new Set<string>();
    for (const { method } of methods) {
      const volumes = measurements(method.steps);
      method.steps.forEach(({ animation }, i) => {
        const plan = planScene(animation, volumes[i]);
        const key = JSON.stringify(plan);
        if (seen.has(key)) return;
        seen.add(key);
        const assets = artwork(PALETTES.dark, plan, tr.liquids, font);
        for (let j = 0; j <= 20; j++) draw(assets, frame(plan, j / 20), tr.liquids, font, j / 20, 0);
      });
    }
  } finally {
    spy.mockRestore();
  }
}, 60000);

test("her yöntem ve aromada gerçek çizim ölçüleri ve kayıtlı Skia kaynakları geçerli", () => {
  const pairs = new Set<string>();
  let maxCalls = 0;
  for (const { method, where } of methods) {
    const volumes = measurements(method.steps);
    method.steps.forEach(({ animation }, i) => {
      const p = planScene(animation, volumes[i]);
      pairs.add(p.a + "/" + p.v);
      const assets = artwork(PALETTES.light, p, tr.liquids, font);
      if (p.ice || p.p.cold) expect(p.hot).toBe(false);
      for (const t of [0, 0.15, 0.37, 0.55, 0.72, 0.88, 0.94, 1]) {
        const m = frame(p, t);
        if (!(m.y >= m.top && m.y <= m.b)) throw Error(where + " #" + (i + 1));
        const pic = draw(assets, m, tr.liquids, font, t, 0);
        maxCalls = Math.max(maxCalls, (pic as unknown as { calls: number }).calls);
        if (t === 1) {
          if (p.mixing) expect(m.layers).toHaveLength(1);
          expect(m.count).toBe(p.p.amount ?? null);
          expect(m.displaced).toBeLessThanOrEqual(48);
          expect(m.target + (m.adds ? m.start * m.cap : 0)).toBeLessThanOrEqual(m.cap + 0.001);
        }
      }
    });
  }
  expect(pairs.size).toBe(50);
  expect(maxCalls).toBeGreaterThan(0);
  expect(maxCalls).toBeLessThan(350);
}, 60000);

test("son taneden veya damladan önce ölçüm ve dolum tamamlanmaz", () => {
  for (const { method } of methods)
    for (const { animation } of method.steps) {
      const plan = planScene(animation);
      if (!plan.adds || !plan.p.amount) continue;
      const landing = plan.dry ? 0.94 : 0.88;
      expect(frame(plan, landing - 0.00001).count).toBeLessThan(plan.p.amount);
      expect(frame(plan, landing).count).toBe(plan.p.amount);
      expect(frame(plan, landing).y).toBe(frame(plan, 1).y);
    }
});

test("buz tek tek düşer, seker ve farklı yüksekliklerde durur", () => {
  const at = (i: number, t: number) => cubePose(i, t, 198, 198);
  expect(at(1, 0.1).u).toBeLessThan(0);
  expect(at(0, 0.1).y).toBeLessThan(at(0, 0.2).y);
  expect(at(0, 0.24).y).toBeLessThan(at(0, 0.2).y);
  expect(at(5, 1).y).toBeLessThan(at(0, 1).y);
  for (let i = 0; i < 6; i++)
    for (let j = 0; j <= 100; j++) {
      const { x, y } = at(i, j / 100);
      if (x < 18 || x > 302 || y < 18 || y > 222) throw Error("Buz kadraj dışında");
    }
});

function example(where: string, n: number) {
  const { steps } = methods.find((m) => m.where === where)!.method;
  return planScene(steps[n - 1].animation, measurements(steps)[n - 1]);
}
test("aktarılan espresso ve önceden demlenen çay, kendi ölçüleriyle korunur", () => {
  const espresso = example("shaken-espresso/makine/klasik", 5);
  expect(espresso.target).toBe(36);
  expect(frame(espresso, 1).count).toBeNull();
  expect(frame(espresso, 1).y).toBeGreaterThan(185);
  const tea = example("iced-tea/shaker/limon", 4);
  expect(tea.start * tea.cap).toBeCloseTo(150);
  expect(tea.target).toBe(30);
  const shot = example("latte/makine/sade", 3);
  expect(shot.duration).toBe(3.5);
  expect((shot.b - frame(shot, 1).y) / (shot.b - shot.top)).toBeCloseTo(36 / 250);
  expect(frame(example("hot-chocolate/tencere/bitter", 3), 1).layers).toEqual(["chocolate"]);
});

// code-review: üç ve daha fazla katmanlı sahnede ortadaki katman da bant olarak çizilir (ör. şurup, süt, matcha).
test("katmanlı içecekte her sıvı kendi rengiyle çizilir", () => {
  let current = "";
  const drawn = new Set<string>();
  const color = jest.spyOn(Skia, "Color").mockImplementation(((c: string) => [c]) as never);
  const paint = jest.spyOn(Skia, "Paint").mockImplementation(
    () => new Proxy({}, { get: (_, key) => (key === "setColor" ? (c: string[]) => (current = c[0]) : () => {}) }) as never,
  );
  const original = Skia.PictureRecorder;
  const recorder = jest.spyOn(Skia, "PictureRecorder").mockImplementation(() => {
    const r = original();
    const begin = r.beginRecording;
    r.beginRecording = (bounds) => {
      const canvas = begin(bounds);
      return new Proxy(canvas, {
        get: (target, key) => (...args: unknown[]) => {
          if (key === "drawRRect") drawn.add(current);
          return Reflect.get(target, key)(...args);
        },
      });
    };
    return r;
  });
  try {
    const plan = example("iced-matcha-latte/kase/vanilya", 7);
    expect(frame(plan, 1).layers).toEqual(["syrup", "milk", "matcha"]);
    const assets = artwork(PALETTES.light, plan, tr.liquids, font);
    draw(assets, frame(plan, 1), tr.liquids, font, 1, 0);
    const s = PALETTES.light.scene;
    expect([...drawn]).toEqual(expect.arrayContaining([s.syrup, s.milk, s.matcha]));
  } finally {
    color.mockRestore();
    paint.mockRestore();
    recorder.mockRestore();
  }
});

// code-review: fincan boyu, çizimin kullandığı hacimle hesaplanır (miktarsız döküm önceki ölçüyü taşır).
test("miktarsız döküm önceki ölçüyle fincan boyuna katılır", () => {
  const text = { tr: "x", en: "x" };
  const steps = [
    { text, animation: { type: "extract", vessel: "machine", params: { amount: 60 } } },
    { text, animation: { type: "pour", vessel: "cup", params: { liquid: "water", amount: 200 } } },
    { text, animation: { type: "pour", vessel: "cup", params: { liquid: "espresso", base: ["water"] } } },
  ] as Parameters<typeof measurements>[0];
  expect(measurements(steps)[2].cupCapacity).toBe(300);
});

// code-review: buzlu tabana buz eklenince "Buz" etiketi bir kez yazılır.
test("buz etiketi tekrarlanmaz", () => {
  const texts: string[] = [];
  const original = Skia.PictureRecorder;
  const recorder = jest.spyOn(Skia, "PictureRecorder").mockImplementation(() => {
    const r = original();
    const begin = r.beginRecording;
    r.beginRecording = (bounds) =>
      new Proxy(begin(bounds), {
        get: (target, key) => (...args: unknown[]) => {
          if (key === "drawText") texts.push(args[0] as string);
          return Reflect.get(target, key)(...args);
        },
      });
    return r;
  });
  try {
    const plan = planScene({ type: "ice", vessel: "glass", params: { base: ["ice", "milk"] } });
    const assets = artwork(PALETTES.light, plan, tr.liquids, font);
    texts.length = 0; // hazırlık kayıtları sayılmaz, yalnızca son kare
    draw(assets, frame(plan, 1), tr.liquids, font, 1, 0);
    expect(texts.filter((s) => s === tr.liquids.ice)).toHaveLength(1);
  } finally {
    recorder.mockRestore();
  }
});
