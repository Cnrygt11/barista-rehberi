// Animasyonlar adım metniyle çelişmez (C grubu). Gerçek katalogdaki her adım denetlenir.
jest.unmock("../../content/recipes");

import { getRecipe, RECIPES } from "../../content/recipes";
import type { Step } from "../../content/types";
import { methodVariants } from "../../test-utils/variants";
import { resolveMethod } from "../../domain/aroma";
import { getPart, idleLoops, sceneAt } from "../timelines";
import type { AnimationSpec } from "../types";

const PROGRESS = [0, 0.25, 0.5, 0.75, 1];
// Aromalı tariflerde her yöntem her aromasıyla taranır.
const ALL = RECIPES.flatMap((r) =>
  methodVariants(r).flatMap(({ where, method: m }) => m.steps.map((step, i) => ({ where: `${where} #${i + 1}`, method: m, step }))),
);
const steamAt = (spec: AnimationSpec, timerSec?: number) =>
  Math.max(...PROGRESS.map((p) => sceneAt(spec, p, { timerSec }).steam ?? 0), getPart(spec.type)!.idle(spec, 0).steam ?? 0);
const stepsOf = (recipeId: string, methodId: string): Step[] =>
  getRecipe(recipeId)!.methods.find((m) => m.id === methodId)!.steps;
const endLayers = (step: Step) => sceneAt(step.animation, 1, { timerSec: step.timerSec }).layers.map((l) => l.liquid);

test("C1: öğütülmüş kahve dökümünün sayacı gram gösterir", () => {
  const grounds = ALL.filter(({ step: { animation: a } }) => a.type === "pour" && a.params.liquid === "grounds" && a.params.amount !== undefined);
  expect(grounds.length).toBeGreaterThan(0);
  for (const { where, step } of grounds) expect([where, sceneAt(step.animation, 1).counter?.unit]).toEqual([where, "g"]);
});

test("C1: espresso dökümü çekim adımıyla aynı birimde (g) sayar", () => {
  const espresso = ALL.filter(({ step: { animation: a } }) => a.type === "pour" && a.params.liquid === "espresso" && a.params.amount !== undefined);
  expect(espresso.length).toBeGreaterThan(5);
  for (const { where, step } of espresso) expect([where, sceneAt(step.animation, 1).counter?.unit]).toEqual([where, "g"]);
});

// Bağımsız inceleme 3: çikolatalı kahve karışımının miktarı kaynak belgede yok; sayaç gösterilmez.
test("Iced Mocha'da çikolatalı kahve dökümü sayaçsız", () => {
  for (const methodId of ["makine", "moka"]) {
    const pour = stepsOf("iced-mocha", methodId).find((s) => /^Çikolatalı (espressoyu|kahveyi)/.test(s.text.tr))!;
    expect([methodId, sceneAt(pour.animation, 1).counter]).toEqual([methodId, undefined]);
  }
});

// Aşama sonu incelemesi: sayaç, metinde aynı sayının yanında yazan birimi gösterir
// (V60 ve Chemex suyu gramla tartar: "30 g", "toplam 250 g").
test("sayacın birimi metindeki birimle aynı", () => {
  // Metin aynı sayıyı iki birimle verebilir ("120 g (yaklaşık 120 ml) tonik"): ikisi de kabul.
  const unitsInText = (text: string, value: number) => [
    ...text.matchAll(new RegExp(`(?:^|[^\\d])(?:\\d+–)?${value}\\s?(g|ml)(?![a-zçğıöşü])`, "g")),
  ].map((m) => m[1]);
  let checked = 0;
  const mismatches: string[] = [];
  for (const { where, step } of ALL) {
    const counter = sceneAt(step.animation, 1, { timerSec: step.timerSec }).counter;
    if (!counter || counter.unit === "s") continue;
    const units = unitsInText(step.text.tr, counter.value);
    if (units.length === 0) continue;
    checked++;
    if (!units.includes(counter.unit)) mismatches.push(`${where}: sayaç ${counter.value} ${counter.unit}, metin ${units}`);
  }
  expect(mismatches).toEqual([]);
  expect(checked).toBeGreaterThan(20);
});

// Bağımsız aşama sonu incelemesi: sayaçtaki sayı kaynaksız olmaz. Adımın metninde ya da
// ipucunda, önceki bir adımın metninde ya da yöntemin malzeme miktarlarında geçer.
test("sayacın değeri metinde ya da yöntemin önceki adımlarında geçer", () => {
  const missing: string[] = [];
  for (const r of RECIPES) {
    for (const { where, method: m } of methodVariants(r)) {
      const ingredients = m.ingredients.map((i) => i.amount.tr).join(" ");
      m.steps.forEach((step, i) => {
        const counter = sceneAt(step.animation, 1, { timerSec: step.timerSec }).counter;
        if (!counter || counter.unit === "s") return;
        const known = [ingredients, step.tip?.tr ?? "", ...m.steps.slice(0, i + 1).map((s) => s.text.tr)].join(" ");
        if (!new RegExp(`(?:^|[^\\d])${counter.value}(?!\\d)`).test(known)) {
          missing.push(`${where} #${i + 1}: ${counter.value} ${counter.unit}`);
        }
      });
    }
  }
  expect(missing).toEqual([]);
});

test("Frappé: su köpüğün altına iner, köpük üstte kalır", () => {
  const steps = stepsOf("frappe", "mikser");
  expect(endLayers(steps[steps.length - 1])).toEqual(["water", "foam"]);
});

test("C4: sayaçsız timer adımı açıkça durağan işaretlidir", () => {
  for (const { where, step } of ALL.filter(({ step }) => step.animation.type === "timer" && step.timerSec === undefined)) {
    expect([where, (step.animation.params as { still?: boolean }).still]).toEqual([where, true]);
  }
});

test("C2: tabanında buz olan döküm buhar çizmez", () => {
  const iced = ALL.filter(({ step: { animation: a } }) => a.type === "pour" && (a.params.base ?? []).includes("ice"));
  expect(iced.length).toBeGreaterThan(5);
  for (const { where, step } of iced) expect([where, steamAt(step.animation)]).toEqual([where, 0]);
});

test("C2: soğuk ya da oda sıcaklığındaki sıvının dökümü buhar çizmez", () => {
  const cold = ALL.filter(({ step }) => step.animation.type === "pour" && /soğuk|oda sıcaklığında/.test(step.text.tr));
  expect(cold.length).toBeGreaterThan(5);
  for (const { where, step } of cold) expect([where, steamAt(step.animation)]).toEqual([where, 0]);
});

test("C3: Affogato'da dondurma buharsız ve ml sayaçsız", () => {
  for (const methodId of ["makine", "moka"]) {
    const scoop = stepsOf("affogato", methodId).find((s) => /dondurma koy/.test(s.text.tr))!;
    expect(steamAt(scoop.animation)).toBe(0);
    expect(sceneAt(scoop.animation, 1).counter).toBeUndefined();
  }
});

test("C4: sayaçsız bekleme adımı durağan: akış, sayaç ve halka yok", () => {
  const waits = ALL.filter(({ step }) => step.timerSec === undefined && /(bekle|demlenmeye bırak)\.$/.test(step.text.tr));
  expect(waits.map((w) => w.where).sort()).toEqual(["chemex/chemex #6", "cold-brew/soguk-demleme #4", "v60/v60 #5"]);
  for (const { where, step } of waits) {
    for (const p of PROGRESS) {
      const s = sceneAt(step.animation, p, {});
      expect([where, s.stream, s.counter, s.ring]).toEqual([where, undefined, undefined, undefined]);
      expect([where, s]).toEqual([where, sceneAt(step.animation, 1, {})]);
    }
  }
});

test("C5: Chemex'te kuru filtre yerleştirme adımı su dökmez ve ıslatma adımının kopyası değil", () => {
  const [place, rinse] = stepsOf("chemex", "chemex");
  expect(place.text.tr).toMatch(/filtreyi.*yerleştir/);
  for (const p of PROGRESS) {
    const s = sceneAt(place.animation, p, {});
    expect(s.stream).toBeUndefined();
    expect(s.layers).toEqual([]);
  }
  expect(place.animation).not.toEqual(rinse.animation);
});

test("C6: kahve değirmeni istemeyen yöntemde değirmen animasyonu yok", () => {
  const noGrinder = ALL.filter(({ method }) => !method.equipment.some((e) => e.itemId === "kahve-degirmeni"));
  for (const { where, step } of noGrinder) {
    expect([where, step.animation.type]).not.toEqual([where, "grind"]);
    expect([where, step.animation.vessel]).not.toEqual([where, "grinder"]);
  }
});

test("C6: tartma adımı öğütülmüş kahve dökümüdür, sayacı tartılan gram", () => {
  const weighs = ALL.filter(({ step }) => /^(\d+ g .*kahve tart|Espressodan .* \d+ g kahve tart)/.test(step.text.tr));
  expect(weighs.length).toBeGreaterThan(10);
  for (const { where, step } of weighs) {
    const grams = Number(step.text.tr.match(/(\d+) g/)![1]);
    expect([where, step.animation.type, sceneAt(step.animation, 1).counter]).toEqual([where, "pour", { value: grams, unit: "g" }]);
  }
});

describe("C7: katmanlar adımdan adıma tutarlı", () => {
  test("Türk kahvesi: son dökümde köpük üstte kalır", () => {
    const steps = stepsOf("turk-kahvesi", "cezve");
    expect(endLayers(steps[steps.length - 1])).toEqual(["brewedCoffee", "foam"]);
  });

  test.each([
    ["caramel-macchiato", "makine", "espresso"],
    ["caramel-macchiato", "moka", "brewedCoffee"],
  ])("%s/%s: kahve köpüğün altına iner, karamel aynı katmanların üstüne", (recipeId, methodId, coffee) => {
    const steps = stepsOf(recipeId, methodId);
    const pourCoffee = steps.find((s) => s.animation.type === "pour" && s.animation.params.liquid === coffee)!;
    const caramel = steps[steps.length - 1];
    expect(endLayers(pourCoffee)).toEqual(["syrup", "milk", coffee, "foam"]);
    expect(caramel.animation.type).toBe("drizzle");
    expect((caramel.animation.params as { base?: string[] }).base).toEqual(endLayers(pourCoffee));
  });

  test.each([
    ["makine", "espresso"],
    ["moka", "brewedCoffee"],
  ])("latte-macchiato/%s: kahve süt ile köpüğün arasına iner", (methodId, coffee) => {
    const steps = stepsOf("latte-macchiato", methodId);
    expect(endLayers(steps[steps.length - 1])).toEqual(["milk", coffee, "foam"]);
  });
});

// Temizlik turu: kare saati yalnızca boştaki sahne gerçekten değişiyorsa çalışır. Döngüsüz adımın
// son karesi zamanla değişmez ve buhar kıvrımı göstermez (kıvrımlar da kare saatiyle döner).
test("döngüsüz adım boşta değişmez ve buharsızdır", () => {
  const still = ALL.filter(({ step }) => !idleLoops(step.animation));
  expect(still.length).toBeGreaterThan(10);
  for (const { where, step } of still) {
    const part = getPart(step.animation.type)!;
    const at = (t: number) => ({ ...sceneAt(step.animation, 1, { timerSec: step.timerSec }), ...part.idle(step.animation, t) });
    const a = at(0);
    for (const t of [0.5, 1.6, 5.1]) expect([where, t, at(t)]).toEqual([where, t, a]);
    expect([where, a.steam ?? 0]).toEqual([where, 0]);
  }
});

// İçerik 1. grup: oda sıcaklığındaki şurup, bal, tarçın, sos ve yoğunlaştırılmış süt buharsız konur
// (aromalı tariflerin tabanı dahil: Bitter Mocha'nın sosu da).
test("aromalı tariflerin koyma adımları buharsız", () => {
  const added = RECIPES.filter((r) => r.aromas).flatMap((r) =>
    r.aromas!.flatMap((a) =>
      r.methods.flatMap((m) =>
        resolveMethod(r, m.id, a.id)!.steps.map((step, i) => ({ where: `${r.id}/${m.id}/${a.id} #${i + 1}`, step })),
      ),
    ),
  ).filter(({ step }) => step.animation.type === "pour" && / koy\.$/.test(step.text.tr));
  expect(added.length).toBeGreaterThan(20);
  for (const { where, step } of added) expect([where, steamAt(step.animation)]).toEqual([where, 0]);
});

// İnceleme: iki malzemenin birlikte konduğu adımda sayaç yalnızca birini saymaz.
test("nane aromasında sos ve şurup koyma adımı sayaçsız", () => {
  for (const id of ["mocha", "iced-mocha"]) {
    for (const methodId of ["makine", "moka"]) {
      const put = resolveMethod(getRecipe(id)!, methodId, "nane")!.steps.find((s) => /nane şurubu koy\.$/.test(s.text.tr))!;
      expect([id, methodId, sceneAt(put.animation, 1).counter]).toEqual([id, methodId, undefined]);
    }
  }
});

// İnceleme: tarçın fincanda kalır, moka kahvesi onun üstüne dökülür.
test("tarçınlı latte moka: kahve tarçının üstüne dökülür", () => {
  const steps = resolveMethod(getRecipe("latte")!, "moka", "tarcin")!.steps;
  const pour = steps.find((s) => s.text.tr.startsWith("Tarçının üstüne"))!;
  expect((pour.animation.params as { base?: string[] }).base).toEqual(["grounds"]);
});

// İçerik 2. grup: çalkalama, blender ve soğuk köpük kendi sahneleriyle; süt köpüğün altına iner.
test("yeni kahveler: shake, blend ve buharsız soğuk köpük", () => {
  for (const methodId of ["makine", "moka"]) {
    const shaken = stepsOf("shaken-espresso", methodId);
    expect([methodId, shaken.find((s) => s.text.tr.startsWith("Kapağı kapat"))?.animation.type]).toEqual([methodId, "shake"]);
    expect([methodId, endLayers(shaken[shaken.length - 1]).slice(-2)]).toEqual([methodId, ["milk", "foam"]]);
    expect([methodId, stepsOf("blended-iced-coffee", methodId).filter((s) => s.animation.type === "blend").length]).toEqual([methodId, 1]);
    // Birkaç malzeme birlikte konur: sayaç yalnızca sütü saymaz (nane adımı gibi, inceleme).
    const putAll = stepsOf("blended-iced-coffee", methodId).find((s) => s.text.tr.startsWith("Blendere"))!;
    expect([methodId, sceneAt(putAll.animation, 1).counter]).toEqual([methodId, undefined]);
    const foam = stepsOf("iced-cappuccino", methodId).find((s) => s.text.tr.startsWith("120 ml soğuk sütü"))!;
    expect([methodId, steamAt(foam.animation)]).toEqual([methodId, 0]);
  }
});

// Katalog genişlemesi §8: çırpmayı anlatan adımlar çırpma sahnesiyle gösterilir.
test("Frappé ve Dalgona'nın mikserle çırpma adımı whisk", () => {
  for (const recipeId of ["frappe", "dalgona"]) {
    const whip = getRecipe(recipeId)!.methods.flatMap((m) => m.steps).filter((s) => s.text.tr.startsWith("Mikserle"));
    expect(whip.length).toBeGreaterThan(0);
    for (const step of whip) {
      expect([recipeId, step.animation.type]).toEqual([recipeId, "whisk"]);
      // Köpük çırpılırken oluşur (sahne incelemesi): başta köpük yok, sonda var.
      expect([recipeId, sceneAt(step.animation, 0).layers.map((l) => l.liquid)]).toEqual([recipeId, ["brewedCoffee"]]);
      expect([recipeId, endLayers(step)]).toEqual([recipeId, ["brewedCoffee", "foam"]]);
    }
  }
});
