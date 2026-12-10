import type { Recipe } from "../content/types";

// Türkçe karakterler düz harfe iner: "turk" Türk'ü, "sicak" Sıcak'ı bulur. toLocaleLowerCase ve
// normalize Hermes'te her cihazda güvenilir olmadığı için eşleme elle yapılır.
const FOLD: Readonly<Record<string, string>> = {
  ı: "i",
  ç: "c",
  ğ: "g",
  ö: "o",
  ş: "s",
  ü: "u",
  â: "a",
  î: "i",
  û: "u",
  é: "e",
  è: "e",
  ê: "e",
  ñ: "n",
};

/** Aramada karşılaştırılan biçim: küçük harf, Türkçe karakterler düz, boşluklar tek. */
export function foldText(text: string): string {
  return text
    .replace(/[Iİ]/g, "i")
    .toLowerCase()
    .replace(/[ıçğöşüâîûéèêñ]/g, (ch) => FOLD[ch])
    .replace(/\s+/g, " ")
    .trim();
}

// Katalog sabit: her tarifin aranan metni bir kez kurulur (ad ve aroma adları, iki dilde).
const haystacks = new WeakMap<Recipe, string>();
function haystackOf(recipe: Recipe): string {
  let text = haystacks.get(recipe);
  if (text === undefined) {
    const labels = (recipe.aromas ?? []).flatMap((a) => [a.label.tr, a.label.en]);
    text = foldText([recipe.name.tr, recipe.name.en, ...labels].join(" "));
    haystacks.set(recipe, text);
  }
  return text;
}

/** Sorgudaki her kelimeyi adında ya da aroma adlarında taşıyan tarifler, katalog sırasıyla. Boş sorgu hepsini verir. */
export function searchRecipes(recipes: readonly Recipe[], query: string): Recipe[] {
  const words = foldText(query).split(" ").filter(Boolean);
  if (words.length === 0) return [...recipes];
  return recipes.filter((recipe) => {
    const text = haystackOf(recipe);
    return words.every((word) => text.includes(word));
  });
}
