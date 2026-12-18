import { getRecipe } from "../../content/recipes";
import type { Recipe } from "../../content/types";
import { aromaMakeable, defaultAroma, resolveMethod, sweetnessOf } from "../aroma";
import { bestMethod, isMakeable, missingFor, oneMissing } from "../availability";
import { defaultSteps } from "../steps";
import type { Inventory } from "../userState";

const latte = getRecipe("latte")!;
const espresso = getRecipe("espresso")!;
const inv = (...ids: string[]): Inventory => ({ ids, updatedAt: 0 });
/** Makinede sade latte yapılabilir, vanilya şurubu yok. */
const LATTE_KITCHEN = inv("espresso-makinesi", "sut-kopurtucu", "kahve-cekirdegi", "sut");

describe("resolveMethod", () => {
  test("aroma verilmezse ilk aroma (sade): taban yöntem", () => {
    const method = resolveMethod(latte, "makine")!;
    expect(method.steps).toHaveLength(3);
    expect(method.ingredients.map((i) => i.itemId)).not.toContain("vanilya-surubu");
  });

  test("vanilya aroması malzemeyi ve adımları değiştirir, ekipman ve etiket tabandan", () => {
    const method = resolveMethod(latte, "makine", "vanilya")!;
    const base = latte.methods.find((m) => m.id === "makine")!;
    expect(method.steps).toHaveLength(4);
    expect(method.ingredients.map((i) => i.itemId)).toContain("vanilya-surubu");
    expect(method.id).toBe("makine");
    expect(method.label).toBe(base.label);
    expect(method.equipment).toBe(base.equipment);
  });

  // İçerik 1. grup: damla sakızlı Türk kahvesi havan ister; aroma ekipmanı da değiştirebilir.
  test("aroma ekipman listesi verirse tabanınkinin yerine geçer", () => {
    const withMortar: Recipe = {
      ...latte,
      aromas: [
        { id: "sade", label: { tr: "Sade", en: "Plain" } },
        { id: "havanli", label: { tr: "Havanlı", en: "With mortar" }, methods: { makine: { equipment: [{ itemId: "havan" }] } } },
      ],
    };
    const base = latte.methods.find((m) => m.id === "makine")!;
    const method = resolveMethod(withMortar, "makine", "havanli")!;
    expect(method.equipment).toEqual([{ itemId: "havan" }]);
    expect(method.steps).toBe(base.steps);
    expect(method.ingredients).toBe(base.ingredients);
  });

  test("aynı girdi için aynı nesne", () => {
    expect(resolveMethod(latte, "moka", "vanilya")).toBe(resolveMethod(latte, "moka", "vanilya"));
    expect(resolveMethod(latte, "makine")).toBe(resolveMethod(latte, "makine", "sade"));
  });

  test("bilinmeyen aroma, yöntem ya da aromasız tarifte aroma → undefined", () => {
    expect(resolveMethod(latte, "makine", "yok")).toBeUndefined();
    expect(resolveMethod(latte, "yok")).toBeUndefined();
    expect(resolveMethod(espresso, "makine", "vanilya")).toBeUndefined();
  });

  test("aromasız tarif: taban yöntem", () => {
    expect(resolveMethod(espresso, "makine")).toBe(espresso.methods[0]);
  });
});

describe("aromaya göre yapılabilirlik", () => {
  test("vanilya şurubu yokken vanilya yapılamaz, tarif yine yapılabilir", () => {
    expect(aromaMakeable(latte, "vanilya", LATTE_KITCHEN)).toBe(false);
    expect(aromaMakeable(latte, "sade", LATTE_KITCHEN)).toBe(true);
    expect(isMakeable(latte, LATTE_KITCHEN)).toBe(true);
    expect(defaultAroma(latte, LATTE_KITCHEN)).toBe("sade");
  });

  test("ilk aroma yapılamıyor, ikincisi yapılıyorsa varsayılan ikincisi", () => {
    const flipped: Recipe = { ...latte, aromas: [...latte.aromas!].reverse() };
    expect(defaultAroma(flipped, LATTE_KITCHEN)).toBe("sade");
    expect(defaultAroma(flipped, inv())).toBe("vanilya");
  });

  test("aromasız tarifte varsayılan aroma yok", () => {
    expect(defaultAroma(espresso, LATTE_KITCHEN)).toBeUndefined();
  });

  test("bestMethod seçili aromanın eksiklerini hesaplar", () => {
    expect(missingFor(bestMethod(latte, LATTE_KITCHEN, "vanilya"), LATTE_KITCHEN)).toEqual(["vanilya-surubu"]);
    expect(missingFor(bestMethod(latte, LATTE_KITCHEN), LATTE_KITCHEN)).toEqual([]);
  });

  test("yalnızca bir aroma yapılabiliyorsa tarif yapılabilir ve tek eksik sayılmaz", () => {
    const vanillaOnly: Recipe = {
      ...latte,
      aromas: latte.aromas!.map((a) =>
        a.id === "sade" ? { ...a, methods: { makine: { ingredients: [{ itemId: "krema", amount: { tr: "1", en: "1" } }] } } } : a,
      ),
    };
    const kitchen = inv("espresso-makinesi", "sut-kopurtucu", "kahve-cekirdegi", "sut", "vanilya-surubu");
    expect(isMakeable(vanillaOnly, kitchen)).toBe(true);
    expect(defaultAroma(vanillaOnly, kitchen)).toBe("vanilya");
    expect(oneMissing(vanillaOnly, kitchen)).toBeNull();
  });

  // code-review: tek eksik, açılış aromasında değil başka bir aromada olabilir.
  test("ilk aroma 2, ikinci aroma 1 eksikse tarif bir eksikle sayılır ve o aromayı söyler", () => {
    const L1 = { tr: "1", en: "1" };
    const twoShort: Recipe = {
      ...latte,
      aromas: [
        { id: "a", label: L1, methods: { makine: { ingredients: [{ itemId: "krema", amount: L1 }, { itemId: "kakao", amount: L1 }] }, moka: { ingredients: [{ itemId: "krema", amount: L1 }, { itemId: "kakao", amount: L1 }] } } },
        { id: "b", label: L1, methods: { makine: { ingredients: [{ itemId: "krema", amount: L1 }] }, moka: { ingredients: [{ itemId: "krema", amount: L1 }, { itemId: "kakao", amount: L1 }] } } },
      ],
    };
    const kitchen = inv("espresso-makinesi", "sut-kopurtucu", "fincan");
    expect(isMakeable(twoShort, kitchen)).toBe(false);
    expect(oneMissing(twoShort, kitchen)).toEqual({ methodId: "makine", aromaId: "b", itemId: "krema" });
  });

  test("defaultSteps varsayılan aromanın adım sayısı", () => {
    const kitchen = inv("espresso-makinesi", "sut-kopurtucu", "kahve-cekirdegi", "sut", "vanilya-surubu");
    const vanillaFirst: Recipe = { ...latte, aromas: [...latte.aromas!].reverse() };
    expect(defaultSteps(vanillaFirst, kitchen)).toBe(4);
    expect(defaultSteps(latte, kitchen)).toBe(3);
  });
});

test("sweetnessOf: aromanın tatlılığı, yoksa tarifin", () => {
  expect(sweetnessOf(latte, "vanilya")).toBe(2);
  expect(sweetnessOf(latte, "sade")).toBe(1);
  expect(sweetnessOf(latte)).toBe(1);
});
