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
import { resolveMethod, sweetnessOf } from "../../domain/aroma";
import { foldText } from "../../domain/search";
import { methodVariants } from "../../test-utils/variants";

const PATH_CHAPTERS = PATHS.flatMap((p) => p.chapters);
const BARISTA_PATH = PATHS.find((p) => p.id === "kahve")!.chapters.flatMap((c) => c.stops.map((s) => s.recipeId));

test("gerçek katalog geçerli", () =>
  expect(validateCatalog({ recipes: RECIPES, items: ITEMS, paths: PATHS })).toEqual([]));

test("gerçek rozetler ve unvanlar geçerli", () => expect(validateBadges(BADGES, TITLES, PATHS)).toEqual([]));

test("Yol rozetleri kendi yolunu anlatır", () => {
  const texts = BADGES.filter((b) => b.rule.kind === "path").map((b) => [b.id, b.rule, b.name, b.description]);
  expect(texts).toEqual([
    ["yolun-yarisi", { kind: "path", pathId: "kahve", fraction: 0.5 }, { tr: "Yolun Yarısı", en: "Halfway There" }, { tr: "Kahve Yolu'nun yarısını tamamla", en: "Finish half of the Coffee Path" }],
    ["yol-tamam", { kind: "path", pathId: "kahve", fraction: 1 }, { tr: "Kahve Yolu Tamam", en: "Coffee Path Complete" }, { tr: "Kahve Yolu'nu tamamla", en: "Finish the Coffee Path" }],
    // Aday listesi §8.
    ["tezgah-yarisi", { kind: "path", pathId: "tezgah", fraction: 0.5 }, { tr: "Tezgâh Yolu'nun Yarısı", en: "Halfway Down the Counter Path" }, { tr: "Tezgâh Yolu'nun yarısını tamamla", en: "Finish half of the Counter Path" }],
    ["tezgah-tamam", { kind: "path", pathId: "tezgah", fraction: 1 }, { tr: "Tezgâh Yolu Tamam", en: "Counter Path Complete" }, { tr: "Tezgâh Yolu'nu tamamla", en: "Finish the Counter Path" }],
  ]);
});

// İçerik 3. grup (2026-12-18): 12 diğer içecek (tarif-kaynaklari §15).
const DIGER = [
  "hot-chocolate", "iced-chocolate", "chai-latte", "iced-chai-latte", "matcha-latte", "iced-matcha-latte",
  "milkshake", "smoothie", "fruit-slush", "lemonade", "virgin-mojito", "iced-tea",
];

test("kahve dışındaki tarifler yalnızca 12 diğer içecek", () =>
  expect(RECIPES.filter((r) => r.category !== "kahve").map((r) => r.id)).toEqual(DIGER));

// İçerik 1. grup (2026-12-10): Vanilla Latte ayrı tarif olmaktan çıktı, Latte'nin vanilya aroması.
// İçerik 2. grup (2026-12-10): beş yeni kahve (tarif-kaynaklari §14; K4 ve K5 kullanıcı kararıyla çıktı).
test("katalog: spec §3'teki 28 tarif, beş yeni kahve ve 12 diğer içecek", () =>
  expect(RECIPES.map((r) => r.id).sort()).toEqual(
    [
      "espresso", "ristretto", "doppio", "lungo", "americano", "turk-kahvesi",
      "latte", "cappuccino", "flat-white", "cortado", "espresso-macchiato", "latte-macchiato",
      "mocha", "caramel-macchiato", "affogato", "espresso-con-panna", "dalgona",
      "iced-americano", "iced-latte", "iced-mocha", "cold-brew", "frappe", "espresso-tonic",
      "v60", "chemex", "french-press", "aeropress", "moka-pot",
      "shaken-espresso", "blended-iced-coffee", "drip-coffee", "iced-cappuccino", "sutlu-turk-kahvesi",
      ...DIGER,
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

// Kural denetimleri aromalı yöntemleri de tarar (aroma ekipmanı da değiştirebilir).
const allMethods = () =>
  RECIPES.flatMap((r) => methodVariants(r).map(({ method }) => ({ recipe: r.id, method })));
// Adım denetimleri aromalı yöntemleri de tarar.
const allSteps = () =>
  RECIPES.flatMap((r) => methodVariants(r)).flatMap(({ where, method }) =>
    method.steps.map((step, i) => ({ where: `${where}#${i + 1}`, step })));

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
    "sutlu-turk-kahvesi": ["cezve"],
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
    "shaken-espresso": ["makine", "moka"],
    "blended-iced-coffee": ["makine", "moka"],
    "iced-cappuccino": ["makine", "moka"],
  },
  demleme: {
    "drip-coffee": ["filtre-makinesi"],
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

// Buzlu Cappuccino'da soğuk köpük kavanozda da olur, köpürtücü iki yöntemde isteğe bağlı (kullanıcı kararı, §14).
// Diğer içeceklerde köpürtücü yalnızca kolaylık (çırpma teli yeter, §15): hep isteğe bağlı.
test("süt köpürtücü: makine yönteminde zorunlu, moka yönteminde isteğe bağlı (spec §2)", () => {
  const wrong = allMethods().flatMap(({ recipe, method }) => {
    const frother = method.equipment.find((e) => e.itemId === "sut-kopurtucu");
    if (!frother) return [];
    const expectOptional = method.id === "moka" || recipe === "iced-cappuccino" || DIGER.includes(recipe);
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

// Katalog genişlemesi, içerik 1. grup: kahve aromaları. Değerler tarif-kaynaklari.md §13'ten (kullanıcı onaylı, 2026-12-10).
describe("kahve aromaları", () => {
  const AROMAS: Record<string, [string, string, string][]> = {
    latte: [["sade", "Sade", "Plain"], ["vanilya", "Vanilya", "Vanilla"], ["karamel", "Karamel", "Caramel"], ["findik", "Fındık", "Hazelnut"], ["bal", "Bal", "Honey"], ["tarcin", "Tarçın", "Cinnamon"]],
    "iced-latte": [["sade", "Sade", "Plain"], ["vanilya", "Vanilya", "Vanilla"], ["karamel", "Karamel", "Caramel"], ["findik", "Fındık", "Hazelnut"], ["spanish", "Spanish Latte", "Spanish Latte"]],
    cappuccino: [["sade", "Sade", "Plain"], ["vanilya", "Vanilya", "Vanilla"], ["karamel", "Karamel", "Caramel"], ["findik", "Fındık", "Hazelnut"]],
    mocha: [["bitter", "Bitter", "Dark"], ["beyaz-cikolata", "Beyaz çikolata", "White chocolate"], ["nane", "Nane", "Mint"]],
    "iced-mocha": [["bitter", "Bitter", "Dark"], ["beyaz-cikolata", "Beyaz çikolata", "White chocolate"], ["nane", "Nane", "Mint"]],
    "turk-kahvesi": [["sade", "Sade", "Plain"], ["damla-sakizi", "Damla sakızlı", "With mastic"]],
    "shaken-espresso": [["klasik", "Klasik", "Classic"], ["esmer-seker", "Esmer şeker", "Brown sugar"], ["vanilya", "Vanilya", "Vanilla"]],
    "blended-iced-coffee": [["sade", "Sade", "Plain"], ["mocha", "Mocha", "Mocha"], ["karamel", "Karamel", "Caramel"], ["beyaz-cikolata", "Beyaz çikolata", "White chocolate"]],
    "iced-cappuccino": [["sade", "Sade", "Plain"], ["vanilya", "Vanilya", "Vanilla"], ["karamel", "Karamel", "Caramel"]],
    // Diğer içecekler (§15).
    "hot-chocolate": [["bitter", "Bitter", "Dark"], ["sutlu", "Sütlü", "Milk chocolate"], ["beyaz-cikolata", "Beyaz çikolata", "White chocolate"]],
    "iced-chocolate": [["bitter", "Bitter", "Dark"], ["beyaz-cikolata", "Beyaz çikolata", "White chocolate"]],
    "iced-chai-latte": [["sade", "Sade", "Plain"], ["vanilya", "Vanilya", "Vanilla"]],
    "matcha-latte": [["sade", "Sade", "Plain"], ["vanilya", "Vanilya", "Vanilla"], ["bal", "Bal", "Honey"]],
    "iced-matcha-latte": [["sade", "Sade", "Plain"], ["vanilya", "Vanilya", "Vanilla"], ["cilek", "Çilek", "Strawberry"], ["mango", "Mango", "Mango"]],
    milkshake: [["vanilya", "Vanilya", "Vanilla"], ["cikolata", "Çikolata", "Chocolate"], ["cilek", "Çilek", "Strawberry"], ["muz", "Muz", "Banana"]],
    smoothie: [["cilek-muz", "Çilek-muz", "Strawberry-banana"], ["orman-meyvesi", "Orman meyvesi", "Mixed berries"], ["mango", "Mango", "Mango"]],
    "fruit-slush": [["cilek", "Çilek", "Strawberry"], ["mango", "Mango", "Mango"], ["orman-meyvesi", "Orman meyvesi", "Mixed berries"], ["karpuz", "Karpuz", "Watermelon"]],
    lemonade: [["sade", "Sade", "Plain"], ["cilek", "Çilek", "Strawberry"], ["nane", "Nane", "Mint"]],
    "iced-tea": [["sade", "Sade", "Plain"], ["seftali", "Şeftali", "Peach"], ["limon", "Limon", "Lemon"], ["hibiskus", "Hibiskus", "Hibiscus"]],
  };

  test("aromalı tarifler ve aromaları, bu sırayla", () => {
    expect(RECIPES.filter((r) => r.aromas).map((r) => r.id).sort()).toEqual(Object.keys(AROMAS).sort());
    for (const [id, aromas] of Object.entries(AROMAS)) {
      expect([id, getRecipe(id)!.aromas!.map((a) => [a.id, a.label.tr, a.label.en])]).toEqual([id, aromas]);
    }
  });

  // Override'ı olmayan yöntem tabanı kullanır (kararlar belgesi): ilk aroma taban, diğerleri her yöntemde yazılı.
  test("ilk aroma taban; diğer her aroma her yöntem için yazılı", () => {
    for (const id of Object.keys(AROMAS)) {
      const recipe = getRecipe(id)!;
      const [first, ...rest] = recipe.aromas!;
      expect([id, first.methods]).toEqual([id, undefined]);
      for (const aroma of rest) {
        expect([id, aroma.id, Object.keys(aroma.methods ?? {}).sort()]).toEqual([id, aroma.id, recipe.methods.map((m) => m.id).sort()]);
      }
    }
  });

  const amountOf = (recipeId: string, aromaId: string, methodId: string, itemId: string) =>
    resolveMethod(getRecipe(recipeId)!, methodId, aromaId)!.ingredients.find((i) => i.itemId === itemId)?.amount.tr;

  // [tarif, aroma, öğe, miktar (tr), süt (tr)] — her iki yöntemde aynı (§13: moka'da miktarlar makineyle aynı).
  const SYRUPS: [string, string, string, string, string | undefined][] = [
    ["latte", "vanilya", "vanilya-surubu", "15–20 ml", "yaklaşık 180 ml"],
    ["latte", "karamel", "karamel-siropu", "15–20 ml", "yaklaşık 180 ml"],
    ["latte", "findik", "findik-surubu", "15–20 ml", "yaklaşık 180 ml"],
    ["latte", "bal", "bal", "1 yemek kaşığı (yaklaşık 15 ml)", "yaklaşık 180 ml"],
    ["latte", "tarcin", "tarcin", "¼ çay kaşığı", "200 ml"],
    ["iced-latte", "vanilya", "vanilya-surubu", "15–20 ml", "150 ml (soğuk)"],
    ["iced-latte", "karamel", "karamel-siropu", "15–20 ml", "150 ml (soğuk)"],
    ["iced-latte", "findik", "findik-surubu", "15–20 ml", "150 ml (soğuk)"],
    ["iced-latte", "spanish", "yogunlastirilmis-sut", "2 yemek kaşığı (yaklaşık 30 ml)", "yaklaşık 120 ml (soğuk)"],
    ["cappuccino", "vanilya", "vanilya-surubu", "15 ml", "yaklaşık 120 ml"],
    ["cappuccino", "karamel", "karamel-siropu", "15 ml", "yaklaşık 120 ml"],
    ["cappuccino", "findik", "findik-surubu", "15 ml", "yaklaşık 120 ml"],
    ["mocha", "beyaz-cikolata", "beyaz-cikolata-sosu", "30 ml (2 yemek kaşığı)", "180–200 ml"],
    ["mocha", "nane", "nane-surubu", "15 ml", "180–200 ml"],
    ["iced-mocha", "beyaz-cikolata", "beyaz-cikolata-sosu", "30 ml", "150 ml (soğuk)"],
    ["iced-mocha", "nane", "nane-surubu", "15 ml", "150 ml (soğuk)"],
  ];

  test.each(SYRUPS)("%s/%s: %s %s, süt %s (makine ve moka)", (recipeId, aromaId, itemId, amount, milk) => {
    for (const methodId of ["makine", "moka"]) {
      expect([methodId, amountOf(recipeId, aromaId, methodId, itemId)]).toEqual([methodId, amount]);
      expect([methodId, amountOf(recipeId, aromaId, methodId, "sut")]).toEqual([methodId, milk]);
    }
  });

  test("beyaz çikolata sosu çikolata sosunun yerine geçer; nanede çikolata sosu kalır", () => {
    for (const id of ["mocha", "iced-mocha"]) {
      for (const methodId of ["makine", "moka"]) {
        expect(amountOf(id, "beyaz-cikolata", methodId, "cikolata-sosu")).toBeUndefined();
        expect(amountOf(id, "nane", methodId, "cikolata-sosu")).toBe(amountOf(id, "bitter", methodId, "cikolata-sosu"));
      }
    }
  });

  test("bal aromasında tarçın isteğe bağlı; tarçında şeker isteğe bağlı", () => {
    for (const methodId of ["makine", "moka"]) {
      const bal = resolveMethod(getRecipe("latte")!, methodId, "bal")!;
      expect(bal.ingredients.find((i) => i.itemId === "tarcin")).toMatchObject({ optional: true });
      const tarcin = resolveMethod(getRecipe("latte")!, methodId, "tarcin")!;
      expect(tarcin.ingredients.find((i) => i.itemId === "seker")).toMatchObject({ optional: true });
    }
  });

  test("tatlılık: tat katan aromalar 2, tarçın ve damla sakızı değiştirmez", () => {
    const sweet = Object.entries(AROMAS).flatMap(([id, aromas]) =>
      aromas.map(([aromaId]) => [`${id}/${aromaId}`, getRecipe(id)!.aromas!.find((a) => a.id === aromaId)!.sweetness]));
    const expected = Object.fromEntries(sweet.map(([where]) => [where, undefined]));
    for (const where of [
      "latte/vanilya", "latte/karamel", "latte/findik", "latte/bal",
      "iced-latte/vanilya", "iced-latte/karamel", "iced-latte/findik", "iced-latte/spanish",
      "cappuccino/vanilya", "cappuccino/karamel", "cappuccino/findik",
      "mocha/beyaz-cikolata", "mocha/nane", "iced-mocha/beyaz-cikolata", "iced-mocha/nane",
      "blended-iced-coffee/mocha", "blended-iced-coffee/karamel", "blended-iced-coffee/beyaz-cikolata",
      "iced-cappuccino/vanilya", "iced-cappuccino/karamel",
      // Diğer içecekler (§15): tatlandırıcısız tabanlara tat katan aromalar.
      "matcha-latte/vanilya", "matcha-latte/bal", "iced-matcha-latte/vanilya", "iced-matcha-latte/cilek",
      "iced-tea/seftali", "fruit-slush/mango",
    ]) expected[where as string] = 2;
    // §15: mango püresi şekersiz, yalnızca meyvenin tadı.
    expected["iced-matcha-latte/mango"] = 1;
    expect(Object.fromEntries(sweet)).toEqual(expected);
    expect(sweetnessOf(getRecipe("latte")!, "tarcin")).toBe(1);
    // §14 öneri: Çalkalanmış Buzlu Espresso'nun her aroması tatlı (tarifin kendisi 2); Blend Sade 1; Buzlu Cappuccino Sade 0.
    expect(["shaken-espresso", "blended-iced-coffee", "iced-cappuccino"].map((id) => getRecipe(id)!.profile.sweetness)).toEqual([2, 1, 0]);
  });

  // Eski vanilla-latte.ts'teki adımlar ve malzemeler (main 01c80cf), iki yöntemde.
  test("Vanilla Latte'nin metni ve miktarları Latte'nin vanilya aromasında aynı kaldı", () => {
    const latte = getRecipe("latte")!;
    const syrup = "Fincanın dibine 15–20 ml vanilya şurubu koy.";
    const makine = resolveMethod(latte, "makine", "vanilya")!;
    expect(makine.steps.map((s) => s.text.tr)).toEqual([
      syrup,
      "18 g ince öğütülmüş kahve tart.",
      "Kahveyi çift shot sepetine koy, yüzeyi düzleştirip dümdüz bastır (tamp).",
      "Şurubun üstüne, fincana 25–30 saniyede yaklaşık 36 g espresso al.",
      "Yaklaşık 180 ml sütü 60–65°C'ye ısıt ve ince bir köpük oluştur.",
      "Sütü espressonun ortasından yavaşça dök, köpüğü en sona bırak.",
    ]);
    expect(makine.ingredients.map((i) => [i.itemId, i.amount.tr])).toEqual([["filtre-kahve", "18 g"], ["vanilya-surubu", "15–20 ml"], ["sut", "yaklaşık 180 ml"]]);
    const moka = resolveMethod(latte, "moka", "vanilya")!;
    expect(moka.steps.map((s) => s.text.tr)).toEqual([
      "Alt hazneye valf hizasına kadar (yaklaşık 150 ml) oda sıcaklığında su koy.",
      "Huniyi alt hazneye yerleştir ve 15 g kahveyle bastırmadan, düz bir şekilde doldur.",
      "Üst parçayı alt hazneye sıkıca vidala.",
      "Kısık-orta ateşte, fokurdama sesi gelene kadar demle.",
      "Yaklaşık 180 ml sütü 60–65°C'ye ısıtıp köpürt.",
      syrup,
      "Şurubun üstüne, fincana yaklaşık 60 ml moka kahvesi dök.",
      "Sütü kahvenin ortasından yavaşça dök, köpüğü en sona bırak.",
    ]);
    expect(moka.ingredients.map((i) => [i.itemId, i.amount.tr])).toEqual([["filtre-kahve", "15 g"], ["su", "yaklaşık 150 ml"], ["vanilya-surubu", "15–20 ml"], ["sut", "yaklaşık 180 ml"]]);
    expect(makine.steps[0].tip).toEqual({ tr: "Daha tatlı seversen şurubu 30 ml'ye kadar artırabilirsin.", en: "If you like it sweeter, you can go up to 30 ml of syrup." });
  });

  test("aromalı yöntemlerde malzeme miktarları TR ve EN'de aynı sayıları taşır", () => {
    const mismatches = RECIPES.flatMap((r) => methodVariants(r)).flatMap(({ where, method }) =>
      method.ingredients
        .filter((i) => numbers(i.amount.tr).join("|") !== numbers(i.amount.en).join("|"))
        .map((i) => `${where}/${i.itemId}: "${i.amount.tr}" ↔ "${i.amount.en}"`));
    expect(mismatches).toEqual([]);
  });

  // İnceleme: aromalı Iced Latte'de bardak ilk adımda seçilir; buz adımı aynı bardağı anlatır.
  test("aromalı Iced Latte: bardak ilk adımda, buz adımı aynı bardağa", () => {
    for (const aromaId of ["vanilya", "karamel", "findik", "spanish"]) {
      for (const methodId of ["makine", "moka"]) {
        const steps = resolveMethod(getRecipe("iced-latte")!, methodId, aromaId)!.steps;
        expect([aromaId, methodId, steps.find((s) => s.text.tr.includes("bardağın dibine"))?.text.tr]).toEqual([aromaId, methodId, expect.stringMatching(/^350–400 ml'lik bir bardağın dibine /)]);
        expect([aromaId, methodId, steps.find((s) => s.animation.type === "ice")?.text]).toEqual([
          aromaId,
          methodId,
          { tr: "Bardağı yarısı ile üçte ikisi arasında buzla doldur.", en: "Fill the glass between half and two-thirds full with ice." },
        ]);
      }
    }
  });

  test("Spanish Latte ve şuruplu Iced Latte: dipteki tatlandırıcı, içmeden önce karıştırma ipucu", () => {
    for (const aromaId of ["vanilya", "karamel", "findik", "spanish"]) {
      for (const methodId of ["makine", "moka"]) {
        const steps = resolveMethod(getRecipe("iced-latte")!, methodId, aromaId)!.steps;
        const put = steps.findIndex((s) => s.text.tr.includes("bardağın dibine "));
        const ice = steps.findIndex((s) => s.animation.type === "ice");
        expect([aromaId, methodId, put >= 0 && put < ice]).toEqual([aromaId, methodId, true]);
        expect([aromaId, methodId, steps[steps.length - 1].tip?.tr]).toEqual([aromaId, methodId, expect.stringMatching(/^İçmeden önce karıştır;/)]);
      }
    }
  });

  test("damla sakızlı Türk kahvesi: havan, '1 tane (2 fincan için)', 'yarım tane' tabiri yok", () => {
    const method = resolveMethod(getRecipe("turk-kahvesi")!, "cezve", "damla-sakizi")!;
    expect(method.equipment.map((e) => e.itemId)).toEqual(["cezve", "havan", "fincan"]);
    expect(method.ingredients.find((i) => i.itemId === "damla-sakizi")?.amount).toEqual({ tr: "1 tane (2 fincan için)", en: "1 piece (for 2 cups)" });
    expect(method.steps[0].text.tr).toBe("1 tane damla sakızını havanda dövüp toz et.");
    expect(method.steps[0].tip?.tr).toMatch(/2 fincana yeter; tek fincan yapıyorsan tozun yarısını kullan/);
    // İnceleme: kahveye eklenen adım da tek fincanlık miktarı söyler (ipucuyla çelişmez).
    expect(method.steps[2].text).toEqual({
      tr: "Dövülmüş sakızın yarısını (1 fincan için), 1 tepeleme tatlı kaşığı (yaklaşık 7 g) çok ince öğütülmüş Türk kahvesini ve isteğe göre şekeri ekle.",
      en: "Add half the ground mastic (for 1 cup), 1 heaped dessert spoon (about 7 g) of very finely ground Turkish coffee and sugar if you like.",
    });
    const texts = method.steps.flatMap((s) => [s.text.tr, s.tip?.tr ?? ""]).join(" ");
    expect(texts).not.toMatch(/yarım tane/i);
    // Sade Türk kahvesi havan istemez.
    expect(resolveMethod(getRecipe("turk-kahvesi")!, "cezve", "sade")!.equipment.map((e) => e.itemId)).toEqual(["cezve", "fincan"]);
  });

  test("yeni Mutfağım öğeleri", () => {
    const names = (ids: string[]) => ids.map((id) => [id, getItem(id)?.kind, getItem(id)?.name]);
    expect(names(["karamel-siropu", "findik-surubu", "nane-surubu", "beyaz-cikolata-sosu", "bal", "tarcin", "yogunlastirilmis-sut", "damla-sakizi", "havan"])).toEqual([
      ["karamel-siropu", "ingredient", { tr: "Karamel şurubu", en: "Caramel syrup" }],
      ["findik-surubu", "ingredient", { tr: "Fındık şurubu", en: "Hazelnut syrup" }],
      ["nane-surubu", "ingredient", { tr: "Nane şurubu", en: "Mint syrup" }],
      ["beyaz-cikolata-sosu", "ingredient", { tr: "Beyaz çikolata sosu", en: "White chocolate sauce" }],
      ["bal", "ingredient", { tr: "Bal", en: "Honey" }],
      ["tarcin", "ingredient", { tr: "Tarçın", en: "Cinnamon" }],
      ["yogunlastirilmis-sut", "ingredient", { tr: "Şekerli yoğunlaştırılmış süt", en: "Sweetened condensed milk" }],
      ["damla-sakizi", "ingredient", { tr: "Damla sakızı", en: "Mastic" }],
      ["havan", "equipment", { tr: "Havan", en: "Mortar and pestle" }],
    ]);
  });
});

// Katalog genişlemesi, içerik 2. grup: yeni kahveler. Değerler tarif-kaynaklari.md §14'ten (kullanıcı onaylı, 2026-12-10).
describe("yeni kahveler", () => {
  const method = (recipeId: string, methodId: string, aromaId?: string) =>
    resolveMethod(getRecipe(recipeId)!, methodId, aromaId ?? getRecipe(recipeId)!.aromas?.[0].id)!;
  const amounts = (recipeId: string, methodId: string, aromaId?: string) =>
    Object.fromEntries(method(recipeId, methodId, aromaId).ingredients.map((i) => [i.itemId, i.amount.tr]));
  const texts = (recipeId: string, methodId: string, aromaId?: string) => method(recipeId, methodId, aromaId).steps.map((s) => s.text.tr);

  // Porsiyon §14 "Porsiyon" notu; profil §14 "Tatlılık ve etiketler".
  test("adlar, etiketler, porsiyon ve profil", () => {
    const rows = ["shaken-espresso", "blended-iced-coffee", "drip-coffee", "iced-cappuccino", "sutlu-turk-kahvesi"].map((id) => {
      const r = getRecipe(id)!;
      return [id, r.name.tr, r.name.en, r.tags, r.category, r.servingMl, r.profile];
    });
    expect(rows).toEqual([
      ["shaken-espresso", "Çalkalanmış Buzlu Espresso", "Iced Shaken Espresso", ["soguk", "tatli"], "kahve", 200, { strength: 2, sweetness: 2, milkiness: 1 }],
      ["blended-iced-coffee", "Buzlu Blend Kahve", "Blended Iced Coffee", ["soguk", "sutlu", "tatli"], "kahve", 200, { strength: 1, sweetness: 1, milkiness: 2 }],
      ["drip-coffee", "Filtre Kahve", "Drip Coffee", ["demleme"], "kahve", 600, { strength: 2, sweetness: 0, milkiness: 0 }],
      ["iced-cappuccino", "Buzlu Cappuccino", "Iced Cappuccino", ["soguk", "sutlu"], "kahve", 300, { strength: 2, sweetness: 0, milkiness: 2 }],
      ["sutlu-turk-kahvesi", "Sütlü Türk Kahvesi", "Turkish Coffee with Milk", ["sutlu"], "kahve", 70, { strength: 2, sweetness: 0, milkiness: 2 }],
    ]);
  });

  test("yeni Mutfağım öğeleri: filtre kahve makinesi, shaker, esmer şeker", () => {
    expect(["filtre-kahve-makinesi", "shaker", "esmer-seker"].map((id) => [id, getItem(id)?.kind, getItem(id)?.name])).toEqual([
      ["filtre-kahve-makinesi", "equipment", { tr: "Filtre kahve makinesi", en: "Drip coffee maker" }],
      ["shaker", "equipment", { tr: "Shaker", en: "Shaker" }],
      ["esmer-seker", "ingredient", { tr: "Esmer şeker", en: "Brown sugar" }],
    ]);
  });

  test.each(["makine", "moka"])("Çalkalanmış Buzlu Espresso/%s: tatlandırıcı sıcak kahvede, 30 sn çalkala, ~80 ml süt; shaker isteğe bağlı", (methodId) => {
    const m = method("shaken-espresso", methodId);
    expect(m.equipment.find((e) => e.itemId === "shaker")).toEqual({ itemId: "shaker", optional: true });
    expect(amounts("shaken-espresso", methodId)).toMatchObject({ seker: "2 çay kaşığı", sut: "yaklaşık 80 ml (soğuk)" });
    expect(amounts("shaken-espresso", methodId, "esmer-seker")).toMatchObject({ "esmer-seker": "2 çay kaşığı" });
    expect(amounts("shaken-espresso", methodId, "vanilya")).toMatchObject({ "vanilya-surubu": "15–20 ml" });
    expect(amounts("shaken-espresso", methodId, "vanilya").seker).toBeUndefined();
    const shake = m.steps.find((s) => s.animation.type === "shake")!;
    expect([shake.text.tr, shake.timerSec, shake.animation.vessel]).toEqual(["Kapağı kapat ve 30 saniye kuvvetle çalkala.", 30, "shaker"]);
    expect(shake.tip?.tr).toMatch(/kapaklı bir kavanoz/);
    // Tatlandırıcı çalkalamadan önce, sıcak kahveye.
    const sweet = m.steps.findIndex((s) => /^Sıcak (espressoya|kahveye) 2 çay kaşığı şeker/.test(s.text.tr));
    expect(sweet).toBeGreaterThanOrEqual(0);
    expect(sweet).toBeLessThan(m.steps.indexOf(shake));
    expect(m.steps[m.steps.length - 1].text.tr).toBe("Üstüne yaklaşık 80 ml soğuk süt dök.");
    const all = texts("shaken-espresso", methodId);
    expect(all).toContain("Köpüğü ve buzuyla birlikte 350 ml'lik bir bardağa dök.");
    if (methodId === "moka") expect(all).toContain("Bir fincana yaklaşık 60 ml moka kahvesi dök.");
    expect(texts("shaken-espresso", methodId, "vanilya")).toContain(
      methodId === "makine" ? "Sıcak espressoya 15–20 ml vanilya şurubu ekle ve karıştır." : "Sıcak kahveye 15–20 ml vanilya şurubu ekle ve karıştır.",
    );
  });

  test.each(["makine", "moka"])("Buzlu Blend Kahve/%s: kahve soğur, ~75 ml süt, 6–8 buz, blender; aromalarda sos blendere", (methodId) => {
    expect(amounts("blended-iced-coffee", methodId)).toMatchObject({ sut: "yaklaşık 75 ml (soğuk)", buz: "6–8 küp", seker: "1–2 çay kaşığı" });
    expect(method("blended-iced-coffee", methodId).ingredients.find((i) => i.itemId === "seker")?.optional).toBe(true);
    expect(method("blended-iced-coffee", methodId).equipment.map((e) => e.itemId)).toContain("blender");
    const steps = texts("blended-iced-coffee", methodId);
    expect(steps).toContain("Buz ufalanıp köpüklü, karla karışık bir kıvam alana kadar çek.");
    expect(steps.some((t) => /soğumaya bırak\.$/.test(t))).toBe(true);
    for (const [aromaId, itemId, amount] of [["mocha", "cikolata-sosu", "30 ml (2 yemek kaşığı)"], ["karamel", "karamel-siropu", "20 ml"], ["beyaz-cikolata", "beyaz-cikolata-sosu", "30 ml (2 yemek kaşığı)"]]) {
      const a = amounts("blended-iced-coffee", methodId, aromaId);
      expect([aromaId, a[itemId], a.seker]).toEqual([aromaId, amount, undefined]);
      expect(texts("blended-iced-coffee", methodId, aromaId).some((t) => t.startsWith("Blendere") && t.includes(amount.split(" (")[0]))).toBe(true);
      // Aromada tatlandırıcı sos ya da şuruptur; şeker adımı düşer.
      expect([aromaId, texts("blended-iced-coffee", methodId, aromaId).some((t) => t.startsWith("İstersen"))]).toEqual([aromaId, false]);
    }
    expect(steps.some((t) => /^İstersen sıcak (espressoya|kahveye) 1–2 çay kaşığı şeker/.test(t))).toBe(true);
    if (methodId === "moka") expect(steps).toContain("Bir fincana yaklaşık 60 ml moka kahvesi dök.");
  });

  test("Filtre Kahve: 40 g orta öğütme, 600 ml soğuk su, 2 kupalık", () => {
    expect(getRecipe("drip-coffee")!.methods.map((m) => [m.id, m.label.tr])).toEqual([["filtre-makinesi", "Filtre kahve makinesiyle"]]);
    expect(amounts("drip-coffee", "filtre-makinesi")).toEqual({ "filtre-kahve": "40 g (orta)", su: "600 ml (soğuk)" });
    expect(method("drip-coffee", "filtre-makinesi").equipment).toEqual([
      { itemId: "filtre-kahve-makinesi" }, { itemId: "terazi", optional: true }, { itemId: "fincan" },
    ]);
    // Kullanıcı kararı: makinenin fincan çizgisiyle karışmasın diye "kupa".
    expect(getRecipe("drip-coffee")!.description.tr).toMatch(/Tarif 2 kupalık\./);
    expect(getRecipe("drip-coffee")!.description.en).toMatch(/Makes 2 mugs\./);
    const steps = method("drip-coffee", "filtre-makinesi").steps;
    expect(steps.map((s) => s.text.tr)).toEqual([
      "Makinenin haznesine 600 ml soğuk su koy.",
      "Kâğıt filtreyi yerleştir.",
      "40 g orta öğütülmüş kahveyi filtreye koy, sepeti hafifçe sallayarak yüzeyi düzleştir.",
      "Makineyi çalıştır ve demleme bitene kadar bekle (yaklaşık 4 dakika).",
      "Sürahiyi hafifçe çevirip kahveyi kupalara paylaştır.",
    ]);
    expect(steps[3].timerSec).toBe(240);
  });

  test.each(["makine", "moka"])("Buzlu Cappuccino/%s: 120 ml soğuk süt buharsız çırpılır, köpürtücü isteğe bağlı; şurup 15 ml", (methodId) => {
    const m = method("iced-cappuccino", methodId);
    expect(m.equipment.find((e) => e.itemId === "sut-kopurtucu")).toEqual({ itemId: "sut-kopurtucu", optional: true });
    expect(amounts("iced-cappuccino", methodId)).toMatchObject({ sut: "120 ml (soğuk)" });
    const froth = m.steps.find((s) => s.text.tr.startsWith("120 ml soğuk sütü"))!;
    expect(froth.animation).toEqual({ type: "whisk", vessel: "pitcher", params: { base: ["milk"], foam: true } });
    expect(froth.tip?.tr).toMatch(/kapaklı bir kavanozda 30–60 saniye çalkala/);
    // Code-review: buhar çubuğu uyarısı yalnızca espresso makinesi olan yöntemde.
    expect([methodId, /buhar çubuğu/.test(froth.tip!.tr), /steam wand/.test(froth.tip!.en)]).toEqual([methodId, methodId === "makine", methodId === "makine"]);
    for (const aromaId of ["vanilya", "karamel"]) {
      const aromaFroth = method("iced-cappuccino", methodId, aromaId).steps.find((s) => s.text.tr.startsWith("120 ml soğuk sütü"))!;
      expect([aromaId, aromaFroth.tip]).toEqual([aromaId, froth.tip]);
      const steps = method("iced-cappuccino", methodId, aromaId).steps;
      expect([aromaId, steps[0].text.tr]).toEqual([aromaId, expect.stringMatching(/^350 ml'lik bir bardağın dibine 15 ml /)]);
      expect([aromaId, steps[steps.length - 1].tip?.tr]).toEqual([aromaId, expect.stringMatching(/^İçmeden önce karıştır;/)]);
    }
  });

  test("Sütlü Türk Kahvesi: su yerine 1 fincan soğuk süt, en kısık ateş, taşma ipucu", () => {
    const m = method("sutlu-turk-kahvesi", "cezve");
    expect(m.ingredients.map((i) => i.itemId)).toEqual(["turk-kahvesi", "sut", "seker"]);
    expect(amounts("sutlu-turk-kahvesi", "cezve")).toEqual({ "turk-kahvesi": "7 g (1 tepeleme tatlı kaşığı)", sut: "65–70 ml (1 fincan, soğuk)", seker: "isteğe göre" });
    expect(m.steps.map((s) => s.text.tr).slice(0, 5)).toEqual([
      "Cezveye 1 Türk kahvesi fincanı (yaklaşık 65–70 ml) soğuk süt koy.",
      "1 tepeleme tatlı kaşığı (yaklaşık 7 g) çok ince öğütülmüş Türk kahvesi ve isteğe göre şeker ekle.",
      "Ocağa koymadan önce bir kez karıştır.",
      "En kısık ateşte, karıştırmadan pişir.",
      "Kenarlarda köpük kabarınca, kaynatmadan ocaktan al.",
    ]);
    expect(m.steps[3].tip?.tr).toBe("Süt sudan çabuk taşar ve dibi tutar; cezvenin başından ayrılma.");
  });
});

// İnceleme (arama): katalog adlarındaki her harf düz harfe iner; eşleme tablosunda olmayan bir aksan
// ("à", "ä") gelirse arama onu aksansız yazınca bulamaz, bu test uyarır.
test("arama: katalog ve aroma adları düz harflere iner", () => {
  const texts = RECIPES.flatMap((r) => [r.name.tr, r.name.en, ...(r.aromas ?? []).flatMap((a) => [a.label.tr, a.label.en])]);
  const odd = texts.filter((text) => !/^[a-z0-9 &'().,\-–]*$/.test(foldText(text)));
  expect(odd).toEqual([]);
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
      "Chocolate",
      "Tea",
      "Spices",
      "Fruit",
      "Other",
    ]));

  test("temel öğeler yok", () => {
    const ids = inventorySections().flatMap((s) => s.items.map((i) => i.id));
    for (const id of ["su", "fincan", "bardak"]) expect(ids).not.toContain(id);
    expect(ids).toHaveLength(ITEMS.length - 3);
  });
});

// Katalog genişlemesi, içerik 3. grup: diğer içecekler. Değerler tarif-kaynaklari.md §15'ten (kullanıcı onaylı, 2026-12-18).
describe("diğer içecekler", () => {
  const amounts = (recipeId: string, aromaId?: string) => {
    const r = getRecipe(recipeId)!;
    const m = resolveMethod(r, r.methods[0].id, aromaId ?? r.aromas?.[0].id)!;
    return Object.fromEntries(m.ingredients.map((i) => [i.itemId, i.amount.tr]));
  };
  const steps = (recipeId: string, aromaId?: string) => {
    const r = getRecipe(recipeId)!;
    return resolveMethod(r, r.methods[0].id, aromaId ?? r.aromas?.[0].id)!.steps;
  };

  test("adlar, etiketler, yöntem, porsiyon ve profil", () => {
    const rows = DIGER.map((id) => {
      const r = getRecipe(id)!;
      return [id, r.name.tr, r.name.en, r.tags, r.methods.map((m) => m.id), r.servingMl, r.profile];
    });
    const p = (sweetness: number, milkiness: number) => ({ strength: 0, sweetness, milkiness });
    expect(rows).toEqual([
      ["hot-chocolate", "Sıcak Çikolata", "Hot Chocolate", ["sutlu", "tatli"], ["tencere"], 270, p(2, 3)],
      ["iced-chocolate", "Buzlu Çikolata", "Iced Chocolate", ["sutlu", "tatli", "soguk"], ["shaker"], 300, p(2, 3)],
      ["chai-latte", "Chai Latte", "Chai Latte", ["sutlu", "tatli"], ["tencere"], 300, p(2, 2)],
      ["iced-chai-latte", "Buzlu Chai Latte", "Iced Chai Latte", ["sutlu", "tatli", "soguk"], ["tencere"], 300, p(2, 2)],
      ["matcha-latte", "Matcha Latte", "Matcha Latte", ["sutlu"], ["kase"], 200, p(0, 2)],
      ["iced-matcha-latte", "Buzlu Matcha Latte", "Iced Matcha Latte", ["sutlu", "soguk"], ["kase"], 300, p(0, 2)],
      ["milkshake", "Milkshake", "Milkshake", ["sutlu", "tatli", "soguk"], ["blender"], 250, p(3, 3)],
      ["smoothie", "Smoothie", "Smoothie", ["soguk", "meyveli"], ["blender"], 300, p(1, 1)],
      ["fruit-slush", "Frozen", "Fruit Slush", ["soguk", "meyveli"], ["blender"], 250, p(1, 0)],
      ["lemonade", "Limonata", "Lemonade", ["soguk", "tatli", "meyveli"], ["bardak"], 350, p(2, 0)],
      ["virgin-mojito", "Alkolsüz Mojito", "Virgin Mojito", ["soguk", "meyveli"], ["bardak"], 300, p(1, 0)],
      ["iced-tea", "Buzlu Çay", "Shaken Iced Tea", ["soguk"], ["shaker"], 300, p(1, 0)],
    ]);
  });

  test("kahve kullanmaz (kahve öğesi ve kahve animasyonu yok)", () => {
    const coffee = ["kahve-cekirdegi", "filtre-kahve", "turk-kahvesi", "hazir-kahve", "espresso-makinesi", "moka-pot"];
    const wrong = allMethods()
      .filter(({ recipe }) => DIGER.includes(recipe))
      .flatMap(({ recipe, method }) => [
        ...[...method.ingredients, ...method.equipment].filter((i) => coffee.includes(i.itemId)).map((i) => `${recipe}: ${i.itemId}`),
        ...method.steps.filter((s) => s.animation.type === "extract" || s.animation.type === "grind").map(() => `${recipe}: kahve adımı`),
      ]);
    expect(wrong).toEqual([]);
  });

  test("seçilen ana ölçüler", () => {
    expect(amounts("matcha-latte")).toMatchObject({ matcha: "3 g (1,5 silme çay kaşığı)", su: "100 ml (yaklaşık 80 °C)" });
    expect(amounts("milkshake")).toMatchObject({ dondurma: "240 ml (1 su bardağı, yaklaşık 135 g)", sut: "60 ml (soğuk)" });
    expect(amounts("smoothie")).toMatchObject({ cilek: "130 g (yaklaşık 7 tane)", yogurt: "100 g" });
    expect(amounts("fruit-slush")).toMatchObject({ cilek: "250 g", limon: "2 çay kaşığı suyu" });
    expect(amounts("fruit-slush", "karpuz").su).toBeUndefined();
  });

  test("sayaçlı adımlar: matcha 15 sn çırpma, smoothie 45 sn, chai 2 dk demleme", () => {
    const timers = (id: string) => steps(id).flatMap((s) => (s.timerSec ? [s.timerSec] : []));
    expect(timers("matcha-latte")).toContain(15);
    expect(timers("smoothie")).toEqual([45]);
    expect(timers("chai-latte")).toContain(120);
  });

  test("Frozen buz kullanmaz; buz yerine donmuş meyve", () => {
    for (const aroma of getRecipe("fruit-slush")!.aromas!) {
      expect([aroma.id, amounts("fruit-slush", aroma.id).buz]).toEqual([aroma.id, undefined]);
      // code-review: sahnede de buz küpü yok.
      const iced = steps("fruit-slush", aroma.id).filter((s) => "base" in (s.animation.params ?? {}) && (s.animation.params as { base?: string[] }).base?.includes("ice"));
      expect([aroma.id, iced.map((s) => s.text.tr)]).toEqual([aroma.id, []]);
    }
  });

  // code-review: buz bardağa girdikten sonra bardaktaki sonraki adımlarda da görünür.
  test.each([["virgin-mojito", undefined], ["lemonade", "nane"], ["lemonade", "sade"], ["lemonade", "cilek"]])(
    "%s/%s: buz adımından sonra bardakta buz kalır",
    (id, aroma) => {
      const all = steps(id, aroma);
      const iceAt = all.findIndex((s) => s.animation.type === "ice");
      const base = (s: (typeof all)[number]) => (s.animation.params as { base?: string[] } | undefined)?.base ?? [];
      const lost = all.slice(iceAt + 1).filter((s) => s.animation.vessel === "glass" && !base(s).includes("ice")).map((s) => s.text.tr);
      expect([iceAt >= 0, lost]).toEqual([true, []]);
    },
  );

  // code-review: Nane'de buz adımı önceki katmanları (şurup, limon, su) korur.
  test("Limonata/Nane: buz adımı şurup, limon ve su katmanlarını korur", () => {
    const ice = steps("lemonade", "nane").find((s) => s.animation.type === "ice")!;
    expect((ice.animation.params as { base: string[] }).base).toEqual(expect.arrayContaining(["syrup", "lemonade", "water"]));
  });

  // Bağımsız inceleme: sayaçlı adım süreyi metinde söyler.
  test("Sıcak Çikolata: 60 sn'lik çırpma adımı süreyi söyler", () => {
    for (const aroma of getRecipe("hot-chocolate")!.aromas!) {
      const timed = steps("hot-chocolate", aroma.id).filter((s) => s.timerSec === 60);
      expect([aroma.id, timed.length, timed.every((s) => /1 dakika/.test(s.text.tr) && /1 minute/.test(s.text.en))]).toEqual([aroma.id, 1, true]);
    }
  });

  test("yeni Mutfağım öğeleri", () => {
    const ids = [
      "yogurt", "bitter-cikolata", "sutlu-cikolata", "beyaz-cikolata", "matcha", "siyah-cay", "hibiskus",
      "kakule", "karanfil", "karabiber", "zencefil", "cilek", "muz", "mango", "orman-meyvesi", "karpuz", "limon",
      "misket-limonu", "meyve-suyu", "seftali-nektari", "maden-suyu", "taze-nane",
    ];
    for (const id of ids) expect([id, getItem(id)?.kind]).toEqual([id, "ingredient"]);
    for (const id of ["matcha-cirpicisi", "narenciye-sikacagi"]) expect([id, getItem(id)?.kind]).toEqual([id, "equipment"]);
  });
});
