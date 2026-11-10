import { validateCatalog } from "../validate";
import type { Item, Recipe } from "../types";

const L = (tr: string, en: string = tr) => ({ tr, en });

function validItems(): Item[] {
  return [
    { id: "sut", name: L("Süt", "Milk"), kind: "ingredient", category: L("Süt ürünleri", "Dairy") },
    { id: "kahve-cekirdegi", name: L("Kahve çekirdeği", "Coffee beans"), kind: "ingredient", category: L("Kahve", "Coffee") },
    { id: "espresso-makinesi", name: L("Espresso makinesi", "Espresso machine"), kind: "equipment", category: L("Kahve makineleri", "Coffee machines") },
    { id: "v60", name: L("V60"), kind: "equipment", category: L("Demleme ekipmanı", "Brewing gear") },
  ];
}

function validRecipe(): Recipe {
  return {
    id: "latte",
    name: L("Latte"),
    description: L("Sütlü kahve", "Coffee with milk"),
    photo: 1,
    tags: ["sutlu"],
    profile: { strength: 1, sweetness: 1, milkiness: 3 },
    difficulty: 2,
    servingMl: 240,
    methods: [
      {
        id: "makine",
        label: L("Espresso makinesiyle", "With an espresso machine"),
        equipment: ["espresso-makinesi"],
        ingredients: [
          { itemId: "kahve-cekirdegi", amount: L("18 g") },
          { itemId: "sut", amount: L("200 ml") },
        ],
        steps: [{ text: L("Çek", "Pull"), animation: { type: "extract", vessel: "machine" } }],
      },
    ],
  };
}

function ok() {
  return { recipes: [validRecipe()], items: validItems(), path: ["latte"] };
}

function expectError(input: ReturnType<typeof ok>, part: string) {
  const errors = validateCatalog(input);
  expect(errors).toContainEqual(expect.stringContaining(part));
}

describe("validateCatalog", () => {
  test("geçerli katalog hata vermez", () => {
    expect(validateCatalog(ok())).toEqual([]);
  });

  test("tekrarlanan tarif id", () => {
    const input = ok();
    input.recipes = [validRecipe(), validRecipe()];
    expectError(input, 'duplicate recipe id "latte"');
  });

  test("tekrarlanan item id", () => {
    const input = ok();
    input.items.push({ id: "sut", name: L("Süt 2", "Milk 2"), kind: "ingredient", category: L("Süt ürünleri", "Dairy") });
    expectError(input, 'duplicate item id "sut"');
  });

  test("kurala uymayan id", () => {
    const input = ok();
    input.items.push(
      { id: "süt", name: L("Süt", "Milk"), kind: "ingredient", category: L("Süt ürünleri", "Dairy") },
      { id: "Sut", name: L("Süt", "Milk"), kind: "ingredient", category: L("Süt ürünleri", "Dairy") },
    );
    expectError(input, 'invalid id "süt"');
    expectError(input, 'invalid id "Sut"');
  });

  test("sözlükte olmayan malzeme", () => {
    const input = ok();
    input.recipes[0].methods[0].ingredients[1].itemId = "sutt";
    expectError(input, 'recipe latte/makine: unknown item "sutt"');
  });

  test("ekipman alanında malzeme", () => {
    const input = ok();
    input.recipes[0].methods[0].equipment = ["sut"];
    expectError(input, 'recipe latte/makine: "sut" is not equipment');
  });

  test("malzeme alanında ekipman", () => {
    const input = ok();
    input.recipes[0].methods[0].ingredients[0].itemId = "v60";
    expectError(input, '"v60" is not an ingredient');
  });

  test("bilinmeyen animasyon tipi", () => {
    const input = ok();
    input.recipes[0].methods[0].steps[0].animation.type = "spin" as never;
    expectError(input, 'recipe latte/makine step 1: unknown animation "spin"');
  });

  test("bilinmeyen kap", () => {
    const input = ok();
    input.recipes[0].methods[0].steps[0].animation.vessel = "mug" as never;
    expectError(input, 'unknown vessel "mug"');
  });

  test("etiketsiz tarif", () => {
    const input = ok();
    input.recipes[0].tags = [];
    expectError(input, "recipe latte: no tags");
  });

  test("yöntemsiz tarif", () => {
    const input = ok();
    input.recipes[0].methods = [];
    expectError(input, "recipe latte: no methods");
  });

  test("adımsız yöntem", () => {
    const input = ok();
    input.recipes[0].methods[0].steps = [];
    expectError(input, "recipe latte/makine: no steps");
  });

  test("aralık dışı profil", () => {
    const input = ok();
    input.recipes[0].profile.strength = 4 as never;
    expectError(input, "recipe latte: strength out of range");
  });

  test("aralık dışı zorluk", () => {
    const input = ok();
    input.recipes[0].difficulty = 0 as never;
    expectError(input, "recipe latte: difficulty out of range");
  });

  test("fotoğrafsız tarif", () => {
    const input = ok();
    input.recipes[0].photo = undefined as unknown as number;
    expectError(input, "recipe latte: missing photo");
  });

  test("yolda olmayan tarif id", () => {
    const input = ok();
    input.path = ["yok"];
    expectError(input, 'path: unknown recipe "yok"');
  });

  test("yolda tekrar", () => {
    const input = ok();
    input.path = ["latte", "latte"];
    expectError(input, 'path: duplicate "latte"');
  });

  describe("iki dilli metin", () => {
    test("eksik İngilizce metin", () => {
      const input = ok();
      input.recipes[0].name = L("Latte", "");
      expectError(input, "recipe latte: missing en text at name");
    });

    test("eksik Türkçe metin", () => {
      const input = ok();
      input.recipes[0].methods[0].steps[0].text = L("", "Pull");
      expectError(input, "recipe latte/makine step 1: missing tr text at text");
    });

    test("eksik item çevirisi", () => {
      const input = ok();
      input.items[0].name = L("Süt", "");
      expectError(input, "item sut: missing en text at name");
    });

    test("eksik item kategorisi çevirisi", () => {
      const input = ok();
      input.items[0].category = L("Süt ürünleri", "");
      expectError(input, "item sut: missing en text at category");
    });

    test("boşluktan ibaret metin eksik sayılır", () => {
      const input = ok();
      input.recipes[0].name = L("Latte", "   ");
      expectError(input, "recipe latte: missing en text at name");
    });

    test("eksik açıklama, yöntem etiketi ve miktar", () => {
      const input = ok();
      input.recipes[0].description = L("", "x");
      input.recipes[0].methods[0].label = L("x", "");
      input.recipes[0].methods[0].ingredients[1].amount = L("200 ml", "");
      expectError(input, "recipe latte: missing tr text at description");
      expectError(input, "recipe latte/makine: missing en text at label");
      expectError(input, "recipe latte/makine: missing en text at ingredients[sut].amount");
    });

    test("tip varsa her iki dilde dolu olmalı, yoksa serbest", () => {
      const input = ok();
      expect(validateCatalog(input)).toEqual([]);
      input.recipes[0].methods[0].steps[0].tip = L("ipucu", "");
      expectError(input, "recipe latte/makine step 1: missing en text at tip");
    });
  });
});
