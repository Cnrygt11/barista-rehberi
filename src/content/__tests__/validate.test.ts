import { validateCatalog } from "../validate";
import type { Item, Recipe } from "../types";

function validItems(): Item[] {
  return [
    { id: "sut", name: "Süt", kind: "ingredient", category: "Süt ürünleri" },
    { id: "kahve-cekirdegi", name: "Kahve çekirdeği", kind: "ingredient", category: "Kahve" },
    { id: "espresso-makinesi", name: "Espresso makinesi", kind: "equipment", category: "Kahve makineleri" },
    { id: "v60", name: "V60", kind: "equipment", category: "Demleme ekipmanı" },
  ];
}

function validRecipe(): Recipe {
  return {
    id: "latte",
    name: "Latte",
    description: "Sütlü kahve",
    photo: 1,
    tags: ["sutlu"],
    profile: { strength: 1, sweetness: 1, milkiness: 3 },
    difficulty: 2,
    servingMl: 240,
    methods: [
      {
        id: "makine",
        label: "Espresso makinesiyle",
        equipment: ["espresso-makinesi"],
        ingredients: [
          { itemId: "kahve-cekirdegi", amount: "18 g" },
          { itemId: "sut", amount: "200 ml" },
        ],
        steps: [{ text: "Çek", animation: { type: "extract", vessel: "machine" } }],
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
    input.items.push({ id: "sut", name: "Süt 2", kind: "ingredient", category: "Süt ürünleri" });
    expectError(input, 'duplicate item id "sut"');
  });

  test("kurala uymayan id", () => {
    const input = ok();
    input.items.push(
      { id: "süt", name: "Süt", kind: "ingredient", category: "Süt ürünleri" },
      { id: "Sut", name: "Süt", kind: "ingredient", category: "Süt ürünleri" },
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
});
