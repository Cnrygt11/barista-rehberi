import { RECIPES } from "../../content/recipes";
import { foldText, searchRecipes } from "../search";

// Telefon notu (2026-12-10): katalog büyüyünce aradığını bulmak zorlaşıyor; Keşfet'te arama kutusu.
describe("foldText", () => {
  test.each([
    ["Türk Kahvesi", "turk kahvesi"],
    ["Sıcak Çikolata", "sicak cikolata"],
    ["IÇED LATTE", "iced latte"],
    ["İstanbul", "istanbul"],
    ["Fındık şurubu", "findik surubu"],
    ["Gâvur", "gavur"],
    ["  Flat   White ", "flat white"],
  ])("%s → %s", (input, folded) => expect(foldText(input)).toBe(folded));
});

describe("searchRecipes (test kataloğu)", () => {
  const ids = (query: string) => searchRecipes(RECIPES, query).map((r) => r.id);

  test("boş ya da boşluk sorgu bütün tarifleri sırasıyla verir", () => {
    expect(ids("")).toEqual(RECIPES.map((r) => r.id));
    expect(ids("   ")).toEqual(RECIPES.map((r) => r.id));
  });

  test("ada göre, büyük-küçük harf ve Türkçe karakterden bağımsız", () => {
    expect(ids("latte")).toEqual(["latte"]);
    expect(ids("LATTE")).toEqual(["latte"]);
    expect(ids("sicak")).toEqual(["sicak-cikolata"]);
    expect(ids("Sıcak")).toEqual(["sicak-cikolata"]);
  });

  test("İngilizce adla da bulur", () => expect(ids("hot choc")).toEqual(["sicak-cikolata"]));

  test("kelime sırası önemli değil, her kelime geçmeli", () => {
    expect(ids("cikolata sicak")).toEqual(["sicak-cikolata"]);
    expect(ids("latte espresso")).toEqual([]);
  });

  test("aroma adıyla, iki dilde", () => {
    expect(ids("vanil")).toEqual(["latte"]);
    expect(ids("vanilla")).toEqual(["latte"]);
    expect(ids("latte vanilya")).toEqual(["latte"]);
  });

  test("eşleşme yoksa boş", () => expect(ids("xyz")).toEqual([]));
});
