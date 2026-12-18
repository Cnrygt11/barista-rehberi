import type { Recipe, TagId } from "../../content/types";
import { filterRecipes, shownCategories, tagsOf } from "../filter";

function makeRecipe(id: string, tags: TagId[], category: Recipe["category"] = "kahve"): Recipe {
  return {
    id,
    name: { tr: id, en: id },
    description: { tr: "", en: "" },
    photo: 0,
    category,
    tags,
    profile: { strength: 0, sweetness: 0, milkiness: 0 },
    servingMl: 100,
    methods: [],
  };
}

const A = makeRecipe("a", ["sert"]);
const B = makeRecipe("b", ["sutlu"]);
const C = makeRecipe("c", ["tatli", "soguk"]);
const all: readonly Recipe[] = [A, B, C];

test("boş seçim tümünü döndürür", () =>
  expect(filterRecipes(all, new Set())).toEqual([A, B, C]));

test("tek etiket yalnızca o etiketi taşıyanları döndürür", () =>
  expect(filterRecipes(all, new Set<TagId>(["soguk"]))).toEqual([C]));

test("birden fazla etiket VEYA mantığıyla çalışır ve girdi sırasını korur", () =>
  expect(filterRecipes(all, new Set<TagId>(["sert", "tatli"]))).toEqual([A, C]));

test("girdi dizisini değiştirmez ve yeni dizi döndürür", () => {
  const input: Recipe[] = [A, B, C];
  const result = filterRecipes(input, new Set<TagId>());
  expect(result).not.toBe(input);
  expect(input).toEqual([A, B, C]);
});

test("tagsOf tariflerde geçen etiketleri TAG_IDS sırasıyla döndürür", () =>
  expect(tagsOf([C, makeRecipe("d", ["sutlu", "sert", "tatli"])])).toEqual(["sert", "sutlu", "tatli", "soguk"]));

// Katalog genişlemesi (aday listesi §5): meyveli içecekler için yeni etiket, en sonda.
test("meyveli etiketi TAG_IDS'in sonunda", () =>
  expect(tagsOf([makeRecipe("e", ["meyveli", "soguk"], "diger"), A])).toEqual(["sert", "soguk", "meyveli"]));

test("shownCategories: tarifi olan kategoriler, CATEGORIES sırasıyla", () => {
  expect(shownCategories([A, B])).toEqual(["kahve"]);
  expect(shownCategories([makeRecipe("d", ["tatli"], "diger"), A])).toEqual(["kahve", "diger"]);
  expect(shownCategories([])).toEqual([]);
});

// Görev 5 incelemesi: sekme geçişi işlenirken dokunulan çip, yeni sekmede olmayan bir etiketi seçili
// bırakabilir. Listede hiç geçmeyen seçili etiket yok sayılır; liste bu yüzden boş kalmaz.
test("listede geçmeyen seçili etiket yok sayılır", () => {
  expect(filterRecipes([B, C], new Set<TagId>(["sert"]))).toEqual([B, C]);
  expect(filterRecipes([B, C], new Set<TagId>(["sert", "soguk"]))).toEqual([C]);
});
