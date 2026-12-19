import type { Step } from "@/content/types";
import type { AnimationSpec, LiquidId, VesselId } from "./types";
import { getPart, sceneAt } from "./timelines";
import { counterUnit } from "./timelines/helpers";

// Nominal capacity, rim, floor and half width of the cutaway in the 320 × 240 drawing.
const dimensions: Record<VesselId, number[]> = {
  cup: [250, 131, 197, 53],
  demitasse: [90, 145, 197, 42],
  machine: [250, 132, 186, 44],
  glass: [300, 79, 198, 41],
  pitcher: [350, 98, 197, 40],
  pot: [450, 116, 192, 66],
  shaker: [500, 76, 201, 44],
  blender: [600, 68, 164, 44],
  cezve: [150, 105, 192, 40],
  frenchPress: [600, 77, 195, 44],
  aeropress: [250, 69, 147, 29],
  grinder: [100, 80, 190, 40],
  moka: [180, 134, 197, 45],
  v60: [300, 138, 198, 45],
  chemex: [600, 132, 200, 54],
  dripper: [500, 140, 194, 49],
};

type Params = {
  liquid?: LiquidId;
  base?: LiquidId[];
  cold?: boolean;
  amount?: number;
  result?: LiquidId;
  under?: boolean;
  foam?: boolean;
};
export type Volumes = Partial<Record<LiquidId, number>> & { cupCapacity?: number; glassCapacity?: number };

// A transfer can omit its amount even when the preceding extraction measured it.
// Carry measurements only within the resolved method, never into the next recipe.
export function measurements(steps: Step[]) {
  const known: Volumes = {};
  const history = steps.map(({ animation, text }) => {
    const before = { ...known };
    const p: Params = animation.params ?? {};
    const liquid = animation.type === "extract" ? "espresso" : p.liquid;
    if (liquid && p.amount !== undefined) known[liquid] = p.amount;
    // Some infusions specify the water only in the step text.
    if (animation.type === "timer" && p.base?.length === 1) {
      const water = text.tr.match(/(\d+)\s*ml\s+su\b/i) ?? text.tr.match(/(\d+)\s*ml\s+suyu/i);
      if (water) known[p.base[0]] = before[p.base[0]] = Number(water[1]);
    }
    return before;
  });
  // Pick one cup size for the whole method, including the extraction into it.
  let cupCapacity = 250;
  let glassCapacity = 300;
  steps.forEach(({ animation, text }, i) => {
    if (animation.vessel === "glass") {
      const size = text.tr.match(/(\d+)(?:[–-](\d+))?\s*ml['’]l[iıüu]k\s+(?:bir\s+)?bard/);
      if (size) glassCapacity = Number(size[2] ?? size[1]);
    }
    if (animation.vessel === "cup" && animation.type === "pour") {
      const { base = [], amount, liquid } = animation.params;
      // planScene ile aynı: miktarsız döküm, tabanda yoksa aynı yöntemdeki önceki ölçüyü taşır.
      const dose = amount ?? (base.includes(liquid) ? 0 : (history[i][liquid] ?? 0));
      const total = base.reduce((sum, id) => sum + (history[i][id] ?? 0), dose);
      if (total > cupCapacity) cupCapacity = Math.ceil(total / 50) * 50;
    }
  });
  return history.map((volumes) => ({ ...volumes, cupCapacity, glassCapacity }));
}

export function planScene(spec: AnimationSpec, known: Volumes = {}) {
  const a = spec.type;
  const p: Params = spec.params ?? {};
  const state = sceneAt(spec, 1);
  const v = state.vessel;
  const dry = p.liquid === "grounds";
  const filter = ["v60", "chemex", "dripper"].includes(v);
  const coneMode = filter && (dry || a === "bloom");
  let [cap, top, b, w] = dimensions[v];
  if (v === "cup" || v === "machine") cap = known.cupCapacity ?? cap;
  if (v === "glass") cap = known.glassCapacity ?? cap;
  if (dry && v === "cup") {
    top = 113;
    b = 173;
    w = 48;
  }
  if (coneMode) {
    top = 65;
    b = 115;
    w = 44;
    cap = v === "chemex" ? 180 : 100;
  }
  const ice = a === "ice" || !!p.base?.includes("ice");
  const base: LiquidId[] = (p.base ?? []).filter((l) => l !== "ice");
  const layers = a === "ice" ? base : state.layers.map((l) => l.liquid);
  const mixing = ["stir", "whisk", "shake", "blend"].includes(a);
  const result =
    p.result ??
    (base.includes("chocolate")
      ? "chocolate"
      : (base.find((l) => l !== "syrup" && l !== "milk" && l !== "foam") ?? base[0] ?? layers[0]));
  const prior = base.reduce((sum, id) => sum + (known[id] ?? 0), 0);
  const dose = p.amount ?? (a === "pour" && p.liquid && !base.includes(p.liquid) ? known[p.liquid] : undefined);
  const adds = ["pour", "extract", "squeeze", "bloom"].includes(a);
  const start = filter || a === "extract" ? 0 : prior;
  const resting = layers.length ? prior || cap * 0.56 : 0;
  const target = dose ?? (adds ? Math.max(0, cap * 0.56 - start) : resting);
  const hot = !ice && !p.cold && (state.steam ?? 0) > 0;
  return {
    a,
    v,
    p,
    cap,
    top,
    b,
    w,
    dry,
    filter,
    coneMode,
    ice,
    base,
    layers,
    mixing,
    result,
    start: start / cap,
    target,
    adds,
    hot,
    unit: counterUnit(spec),
    duration: (getPart(a)?.durationMs ?? 0) / 1000,
  };
}
export type Plan = ReturnType<typeof planScene>;

export function cubePose(i: number, t: number, surface: number, bottom: number) {
  "worklet";
  const u = (t - i * 0.132) / 0.2;
  const f = Math.max(0, Math.min(1, u));
  const bounce = Math.max(0, u - 1);
  const h = Math.abs(Math.sin(6 * bounce)) * 13 * Math.exp(-3.7 * bounce);
  const at = bottom - [11, 11, 33, 34, 35, 57][i] - Math.max(0, bottom - surface - 24);
  const x = [144, 171, 184, 158, 133, 171][i] + 12 * (1 - f) * (i % 2 ? 1 : -1);
  return { x, y: 25 + (at - 25) * f * f - h, at, u, bounce, angle: (i % 2 ? 1 : -1) * (0.28 + 1.3 * (1 - f) + h * 0.03) };
}

export function frame(plan: Plan, t: number) {
  "worklet";
  const { a, p, cap, dry, adds, b, top, v } = plan;
  const landing = dry ? 0.94 : 0.88;
  const k = adds ? (t >= landing ? 1 : Math.max(0, (t - (landing - 0.64)) / 0.64)) : Math.min(1, t / 0.96);
  const count =
    a === "timer" || p.amount === undefined ? null : k >= 1 ? p.amount : Math.min(p.amount - 1, Math.floor(p.amount * k));
  let ml = adds ? plan.start * cap + plan.target * k : plan.target;
  if (a === "press" && v === "aeropress") ml *= 1 - Math.min(1, Math.max(0, (t - 0.1) / 0.84));
  if (a === "steam" && v === "moka") ml *= 1 - 0.68 * k;
  // Six 2 cm cubes. Only their submerged fraction displaces liquid.
  let displaced = 0;
  if (plan.ice && ml > 0) {
    for (let i = 0; i < 6; i++) {
      const cube = cubePose(i, a === "ice" ? t : 1, b - ((b - top) * ml) / cap, b);
      const depth = ((b - top) * ml) / cap - (b - cube.y - 12);
      if (cube.u >= 0) displaced += 8 * Math.min(0.917, Math.max(0, depth / 24));
    }
  }
  const y = b - (b - top) * Math.min(1, (ml + displaced) / cap);
  const layers = plan.mixing && t >= 0.9 && plan.result ? [plan.result] : plan.layers;
  return { ...plan, k, count, y, layers, displaced };
}
export type Frame = ReturnType<typeof frame>;
