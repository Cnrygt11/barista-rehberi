import type { Method, Recipe } from "../../content/types";
import { bestMethod, has, isMakeable, missingFor, oneMissing } from "../availability";
import type { Inventory } from "../userState";

const L = (s: string) => ({ tr: s, en: s });

function method(id: string, equipment: Method["equipment"], ingredients: string[], optional: string[] = []): Method {
  return {
    id,
    label: L(id),
    equipment,
    ingredients: [
      ...ingredients.map((itemId) => ({ itemId, amount: L("1") })),
      ...optional.map((itemId) => ({ itemId, amount: L("1"), optional: true })),
    ],
    steps: [],
  };
}

const makine = method(
  "makine",
  [{ itemId: "espresso-makinesi" }, { itemId: "terazi", optional: true }, { itemId: "fincan" }],
  ["kahve-cekirdegi"],
  ["seker"],
);
const moka = method("moka", [{ itemId: "moka-pot" }], ["filtre-kahve", "su"]);

const recipe: Recipe = {
  id: "deneme",
  name: L("Deneme"),
  description: L("Deneme"),
  photo: 0,
  category: "kahve",
  tags: ["sert"],
  profile: { strength: 0, sweetness: 0, milkiness: 0 },
  servingMl: 100,
  methods: [makine, moka],
};

const inv = (...ids: string[]): Inventory => ({ ids, updatedAt: 0 });

describe("has", () => {
  test("temel öğeler hep var", () => {
    expect(has(inv(), "su")).toBe(true);
    expect(has(inv(), "fincan")).toBe(true);
  });

  test("diğer öğeler envantere bakar", () => {
    expect(has(inv(), "sut")).toBe(false);
    expect(has(inv("sut"), "sut")).toBe(true);
  });

  test("çekirdek ve değirmen birlikte öğütülmüş kahve sayılır", () => {
    expect(has(inv("kahve-cekirdegi", "kahve-degirmeni"), "filtre-kahve")).toBe(true);
    expect(has(inv("kahve-cekirdegi"), "filtre-kahve")).toBe(false);
    expect(has(inv("kahve-degirmeni"), "filtre-kahve")).toBe(false);
  });
});

test("missingFor: isteğe bağlı ve temel öğeler hariç, önce ekipman", () => {
  expect(missingFor(makine, inv())).toEqual(["espresso-makinesi", "kahve-cekirdegi"]);
  expect(missingFor(makine, inv("espresso-makinesi", "kahve-cekirdegi"))).toEqual([]);
});

describe("bestMethod", () => {
  test("eşitlikte ilk yöntem", () => expect(bestMethod(recipe, inv()).id).toBe("makine"));
  test("en az eksikli yöntem", () => expect(bestMethod(recipe, inv("moka-pot")).id).toBe("moka"));
});

test("isMakeable: eşdeğerlik üzerinden yapılabilir", () => {
  expect(isMakeable(recipe, inv())).toBe(false);
  expect(isMakeable(recipe, inv("moka-pot", "kahve-cekirdegi", "kahve-degirmeni"))).toBe(true);
});

describe("oneMissing", () => {
  test("tek eksik en az eksikli yöntemden", () =>
    expect(oneMissing(recipe, inv("moka-pot"))).toEqual({ methodId: "moka", itemId: "filtre-kahve" }));

  test("yapılabilen tarif şeride girmez", () =>
    expect(oneMissing(recipe, inv("espresso-makinesi", "kahve-cekirdegi"))).toBeNull());

  test("en az 2 eksikte null", () => expect(oneMissing(recipe, inv())).toBeNull());
});
