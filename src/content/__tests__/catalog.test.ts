// Bu dosya gerçek kataloğu denetler; jest.setup.ts'teki test kataloğu taklidi kapatılır.
jest.unmock("../recipes");
jest.unmock("../path");

import { getItem, inventorySections, isBasic, ITEMS } from "../items";
import type { Item, Recipe } from "../types";
import { PATHS } from "../path";
import { getRecipe, RECIPES } from "../recipes";
import { BADGES } from "../badges";
import { TITLES } from "../titles";
import { validateBadges, validateCatalog } from "../validate";

const PATH_CHAPTERS = PATHS.flatMap((p) => p.chapters);
const BARISTA_PATH = PATHS.find((p) => p.id === "kahve")!.chapters.flatMap((c) => c.stops.map((s) => s.recipeId));

test("gerçek katalog geçerli", () =>
  expect(validateCatalog({ recipes: RECIPES, items: ITEMS, paths: PATHS })).toEqual([]));

test("gerçek rozetler ve unvanlar geçerli", () => expect(validateBadges(BADGES, TITLES, PATHS)).toEqual([]));

test("Kahve Yolu rozetleri Kahve Yolu'nu anlatır", () => {
  const texts = BADGES.filter((b) => b.rule.kind === "path").map((b) => [b.id, b.rule, b.name, b.description]);
  expect(texts).toEqual([
    ["yolun-yarisi", { kind: "path", pathId: "kahve", fraction: 0.5 }, { tr: "Yolun Yarısı", en: "Halfway There" }, { tr: "Kahve Yolu'nun yarısını tamamla", en: "Finish half of the Coffee Path" }],
    ["yol-tamam", { kind: "path", pathId: "kahve", fraction: 1 }, { tr: "Kahve Yolu Tamam", en: "Coffee Path Complete" }, { tr: "Kahve Yolu'nu tamamla", en: "Finish the Coffee Path" }],
  ]);
});

test("katalog altyapı dalında yalnızca kahve kategorisinde", () =>
  expect(RECIPES.filter((r) => r.category !== "kahve").map((r) => r.id)).toEqual([]));

test("katalog spec §3'teki 29 tarif", () =>
  expect(RECIPES.map((r) => r.id).sort()).toEqual(
    [
      "espresso", "ristretto", "doppio", "lungo", "americano", "turk-kahvesi",
      "latte", "cappuccino", "flat-white", "cortado", "espresso-macchiato", "latte-macchiato",
      "mocha", "caramel-macchiato", "vanilla-latte", "affogato", "espresso-con-panna", "dalgona",
      "iced-americano", "iced-latte", "iced-mocha", "cold-brew", "frappe", "espresso-tonic",
      "v60", "chemex", "french-press", "aeropress", "moka-pot",
    ].sort(),
  ));

test("Barista Yolu tasarımındaki 18 kahve, bu sırayla (2026-11-15)", () =>
  expect(BARISTA_PATH).toEqual([
    "french-press", "cold-brew", "turk-kahvesi", "moka-pot",
    "v60", "chemex", "aeropress",
    "espresso", "ristretto", "americano",
    "latte", "cappuccino", "flat-white", "cortado",
    "mocha", "caramel-macchiato", "iced-latte", "espresso-tonic",
  ]));

// İnceleme: bölümün badgeId'si var olan ve o bölümü gösteren bir rozete bağlı.
test("her bölümün rozeti var ve o bölümü gösteriyor", () => {
  for (const chapter of PATH_CHAPTERS) {
    const badge = BADGES.find((b) => b.id === chapter.badgeId);
    expect([chapter.id, badge?.rule]).toEqual([chapter.id, { kind: "chapter", chapterId: chapter.id }]);
  }
});

test("her bölüm rozetinin bölümü var", () =>
  expect(
    BADGES.flatMap((b) => (b.rule.kind === "chapter" ? [b.rule.chapterId] : [])),
  ).toEqual(PATH_CHAPTERS.map((c) => c.id)));

test("getRecipe", () => {
  expect(getRecipe("latte")?.name).toEqual({ tr: "Latte", en: "Latte" });
  expect(getRecipe("yok")).toBeUndefined();
});

// B1: aramalar sözlükten (Map) yapılır; her çağrıda dizi taranmaz.
test("getRecipe ve getItem her öğeyi kendi nesnesiyle, diziyi taramadan bulur", () => {
  const findRecipe = jest.spyOn(RECIPES as Recipe[], "find");
  const findItem = jest.spyOn(ITEMS as Item[], "find");
  for (const r of RECIPES) expect(getRecipe(r.id)).toBe(r);
  for (const i of ITEMS) expect(getItem(i.id)).toBe(i);
  expect(getRecipe("constructor")).toBeUndefined();
  expect(getItem("constructor")).toBeUndefined();
  expect(findRecipe).not.toHaveBeenCalled();
  expect(findItem).not.toHaveBeenCalled();
  findRecipe.mockRestore();
  findItem.mockRestore();
});

test("latte iki yöntemli", () =>
  expect(getRecipe("latte")!.methods.map((m) => m.id)).toEqual(["makine", "moka"]));

test("temel öğeler", () =>
  expect(ITEMS.filter((i) => i.basic).map((i) => i.id).sort()).toEqual(["bardak", "fincan", "su"]));

test("isBasic", () => {
  expect(isBasic("su")).toBe(true);
  expect(isBasic("sut")).toBe(false);
});

test.each(["espresso", "french-press"])("%s: terazi isteğe bağlı ve ipucu var", (id) => {
  const method = getRecipe(id)!.methods[0];
  expect(method.equipment.find((e) => e.itemId === "terazi")).toEqual({ itemId: "terazi", optional: true });
  expect(method.steps[0].tip).toEqual({
    tr: "Terazin yoksa: 1 düz yemek kaşığı yaklaşık 5 g.",
    en: "No scale? 1 level tablespoon is about 5 g.",
  });
});

// Kullanıcının tamamlanma kayıtları bu kimliklere bağlı (Aşama 4); değişirse kayıtlar katalog dışına düşer.
const PRESERVED_IDS: [string, string][] = [
  ["espresso", "makine"],
  ["french-press", "press"],
  ["latte", "makine"],
  ["latte", "moka"],
];

test.each(PRESERVED_IDS)("kimlik korunur: %s/%s", (recipeId, methodId) =>
  expect(getRecipe(recipeId)?.methods.map((m) => m.id)).toContain(methodId));

const allMethods = () => RECIPES.flatMap((r) => r.methods.map((m) => ({ recipe: r.id, method: m })));
const allSteps = () =>
  allMethods().flatMap(({ recipe, method }) =>
    method.steps.map((step, i) => ({ where: `${recipe}/${method.id}#${i + 1}`, step })));

test("hiçbir yöntem kahve çekirdeği istemez (öğütülmüş kahve kuralı)", () => {
  const offenders = allMethods()
    .filter(({ method }) =>
      [...method.equipment, ...method.ingredients].some((e) => e.itemId === "kahve-cekirdegi"))
    .map(({ recipe, method }) => `${recipe}/${method.id}`);
  expect(offenders).toEqual([]);
});

test("belirsiz 'ölçü kaşığı' ipucu kullanılmaz", () => {
  const texts = allSteps().flatMap(({ step }) => [step.text, step.tip].filter((t) => t !== undefined));
  for (const t of texts) {
    expect(t.tr).not.toMatch(/ölçü kaşığı/i);
    expect(t.en).not.toMatch(/coffee scoop/i);
  }
});

test("espresso tek shot: 9 g kahve, ~18 g çekim", () => {
  const method = getRecipe("espresso")!.methods.find((m) => m.id === "makine")!;
  expect(method.ingredients.find((i) => i.itemId === "filtre-kahve")?.amount).toEqual({ tr: "9 g", en: "9 g" });
  expect(method.steps.find((s) => s.animation?.type === "extract")?.animation).toEqual({
    type: "extract",
    vessel: "machine",
    params: { amount: 18 },
  });
});

test("latte moka: alt hazneye sıcak su değil, oda sıcaklığında su", () => {
  const first = getRecipe("latte")!.methods.find((m) => m.id === "moka")!.steps[0].text;
  expect(first.tr).toMatch(/oda sıcaklığında/);
  expect(first.tr).not.toMatch(/sıcak su/i);
  expect(first.en).not.toMatch(/hot water/i);
});

// Sayılar sırasız karşılaştırılır: çeviride cümle sırası değişebilir ("25–30 saniye içinde 36 g" ↔ "36 g in 25–30 seconds").
const numbers = (s: string) =>
  (s.match(/\d+([.,]\d+)?/g) ?? []).map((n) => n.replace(",", ".")).sort();

test("her adımda TR ve EN aynı sayıları taşır", () => {
  const mismatches = allSteps().flatMap(({ where, step }) =>
    [step.text, step.tip]
      .filter((t) => t !== undefined)
      .filter((t) => numbers(t.tr).join("|") !== numbers(t.en).join("|"))
      .map((t) => `${where}: "${t.tr}" ↔ "${t.en}"`));
  expect(mismatches).toEqual([]);
});

// Spec §3: grup (birincil etiket) → tarif → yöntem id'leri. Her grup eklendikçe genişler.
const GROUPS: Record<string, Record<string, string[]>> = {
  sert: {
    espresso: ["makine"],
    ristretto: ["makine"],
    doppio: ["makine"],
    lungo: ["makine"],
    americano: ["makine", "moka"],
    "turk-kahvesi": ["cezve"],
  },
  sutlu: {
    latte: ["makine", "moka"],
    cappuccino: ["makine", "moka"],
    "flat-white": ["makine", "moka"],
    cortado: ["makine", "moka"],
    "espresso-macchiato": ["makine", "moka"],
    "latte-macchiato": ["makine", "moka"],
  },
  tatli: {
    mocha: ["makine", "moka"],
    "caramel-macchiato": ["makine", "moka"],
    "vanilla-latte": ["makine", "moka"],
    affogato: ["makine", "moka"],
    "espresso-con-panna": ["makine", "moka"],
    dalgona: ["mikser"],
  },
  soguk: {
    "iced-americano": ["makine", "moka"],
    "iced-latte": ["makine", "moka"],
    "iced-mocha": ["makine", "moka"],
    "cold-brew": ["soguk-demleme"],
    frappe: ["mikser"],
    "espresso-tonic": ["makine", "moka"],
  },
  demleme: {
    v60: ["v60"],
    chemex: ["chemex"],
    "french-press": ["press"],
    aeropress: ["aeropress"],
    "moka-pot": ["moka"],
  },
};

test("demleme suyu: AeroPress 85°C (üretici), diğer demlemeler 92–96°C aralığında", () => {
  const temps = (id: string) =>
    getRecipe(id)!.methods.flatMap((m) => m.steps.flatMap((s) => s.text.tr.match(/\d+(–\d+)?°C/g) ?? []));
  expect(temps("aeropress")).toEqual(["85°C"]);
  for (const id of ["v60", "chemex", "french-press"])
    for (const t of temps(id)) expect(t).toMatch(/^9[2-6]–9[2-6]°C$/);
});

test.each(["dalgona", "frappe"])("%s hazır kahve ister (öğütülmüş kahveyle olmaz)", (id) => {
  const ids = getRecipe(id)?.methods[0].ingredients.map((i) => i.itemId);
  expect(ids).toContain("hazir-kahve");
  expect(ids).not.toContain("filtre-kahve");
});

test("saatlik bekleme sayaca konmaz (sayaç dakika:saniye gösterir, Adım Modu ekranı açık tutar)", () => {
  const long = allSteps().filter(({ step }) => (step.timerSec ?? 0) > 60 * 60).map(({ where }) => where);
  expect(long).toEqual([]);
});

test("süt köpürtücü: makine yönteminde zorunlu, moka yönteminde isteğe bağlı (spec §2)", () => {
  const wrong = allMethods().flatMap(({ recipe, method }) => {
    const frother = method.equipment.find((e) => e.itemId === "sut-kopurtucu");
    if (!frother) return [];
    const expectOptional = method.id === "moka";
    return Boolean(frother.optional) === expectOptional ? [] : [`${recipe}/${method.id}`];
  });
  expect(wrong).toEqual([]);
});

describe.each(Object.entries(GROUPS))("grup %s", (tag, recipes) => {
  test.each(Object.entries(recipes))("%s: katalogda, yöntemleri ve etiketi doğru", (id, methodIds) => {
    const recipe = getRecipe(id);
    expect(recipe?.methods.map((m) => m.id)).toEqual(methodIds);
    expect(recipe?.tags).toContain(tag);
  });
});

// Görev 9: her tarifin kendi fotoğrafı (jest'te .webp taklit edildiği için kaynak ve diskten denetlenir).
describe("fotoğraflar", () => {
  const fs = jest.requireActual<{ readFileSync(p: string, enc: string): string; existsSync(p: string): boolean }>("fs");

  test.each(RECIPES.map((r) => r.id))("%s: kendi fotoğrafını kullanır, dosya diskte var", (id) => {
    const source = fs.readFileSync(`src/content/recipes/${id}.ts`, "utf8");
    expect(source).toContain(`require("../../../assets/photos/${id}.webp")`);
    expect(fs.existsSync(`assets/photos/${id}.webp`)).toBe(true);
  });

  test("yer tutucu kalmadı", () => {
    expect(fs.existsSync("assets/photos/_yer-tutucu.webp")).toBe(false);
  });
});

test("AeroPress yazımı iki dilde aynı", () =>
  expect(ITEMS.find((i) => i.id === "aeropress")?.name).toEqual({ tr: "AeroPress", en: "AeroPress" }));

describe("inventorySections", () => {
  test("önce ekipman kategorileri, sözlük sırasıyla", () =>
    expect(inventorySections().map((s) => s.key)).toEqual([
      "Coffee machines",
      "Brewing gear",
      "Accessories",
      "Coffee",
      "Dairy",
      "Sweeteners",
      "Other",
    ]));

  test("temel öğeler yok", () => {
    const ids = inventorySections().flatMap((s) => s.items.map((i) => i.id));
    for (const id of ["su", "fincan", "bardak"]) expect(ids).not.toContain(id);
    expect(ids).toHaveLength(ITEMS.length - 3);
  });
});
