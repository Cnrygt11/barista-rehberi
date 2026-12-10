import type { LiquidId } from "../../animation/types";
import type { Method, Recipe, Step } from "../types";
import { putStep } from "./aromas";
import { doubleShot, ICED_MILK_GLASS_STEP, ICED_MILK_STEP, mokaBrew, mokaPour } from "./steps";

const SAUCE_STEP: Step = {
  text: { tr: "Küçük bir fincana 20–30 ml çikolata sosu koy.", en: "Put 20–30 ml of chocolate sauce in a small cup." },
  animation: { type: "pour", vessel: "cup", params: { liquid: "chocolate", amount: 30, cold: true } },
};

const INTO = { tr: "Sosun üstüne, fincana", en: "into the cup over the sauce" };

/** Iced Mocha'nın iki yöntemi; aromalar yalnızca sosu (adım, malzeme, sahnedeki katman) değiştirir. */
function icedMochaSteps(sauce: Step, layer: LiquidId): Record<"makine" | "moka", Step[]> {
  return {
    makine: [
      sauce,
      ...doubleShot(INTO),
      {
        text: { tr: "Çikolata eriyene kadar karıştır.", en: "Stir until the chocolate has melted." },
        animation: { type: "stir", vessel: "cup", params: { base: [layer, "espresso"] } },
      },
      ICED_MILK_GLASS_STEP,
      ICED_MILK_STEP,
      {
        text: { tr: "Çikolatalı espressoyu sütün üstüne dök.", en: "Pour the chocolate espresso over the milk." },
        // Karışımın miktarı kaynakta yok (espresso + sos): sayaçsız.
        animation: { type: "pour", vessel: "glass", params: { liquid: "espresso", base: ["ice", "milk"] } },
      },
    ],
    moka: [
      ...mokaBrew(),
      sauce,
      mokaPour(INTO, "cup", [layer]),
      {
        text: { tr: "Çikolata eriyene kadar karıştır.", en: "Stir until the chocolate has melted." },
        animation: { type: "stir", vessel: "cup", params: { base: [layer, "brewedCoffee"] } },
      },
      ICED_MILK_GLASS_STEP,
      ICED_MILK_STEP,
      {
        text: { tr: "Çikolatalı kahveyi sütün üstüne dök.", en: "Pour the chocolate coffee over the milk." },
        animation: { type: "pour", vessel: "glass", params: { liquid: "brewedCoffee", base: ["ice", "milk"] } },
      },
    ],
  };
}

const CHOCOLATE_SAUCE = { itemId: "cikolata-sosu", amount: { tr: "20–30 ml", en: "20–30 ml" } };
const MILK = { itemId: "sut", amount: { tr: "150 ml (soğuk)", en: "150 ml (cold)" } };
const ICE = { itemId: "buz", amount: { tr: "bardağın yarısı–üçte ikisi", en: "half to two-thirds of the glass" } };
const ingredientsFor = (sauces: Method["ingredients"]) => ({
  makine: [{ itemId: "filtre-kahve", amount: { tr: "18 g", en: "18 g" } }, ...sauces, MILK, ICE],
  moka: [
    { itemId: "filtre-kahve", amount: { tr: "15 g", en: "15 g" } },
    { itemId: "su", amount: { tr: "yaklaşık 150 ml", en: "about 150 ml" } },
    ...sauces,
    MILK,
    ICE,
  ],
});

const BASE = icedMochaSteps(SAUCE_STEP, "chocolate");
const BASE_ITEMS = ingredientsFor([CHOCOLATE_SAUCE]);

// Aromalar (tarif-kaynaklari §13): beyaz çikolatada sos 30 ml; nanede çikolata sosu + 15 ml nane şurubu.
const WHITE = icedMochaSteps(
  putStep({ tr: "Küçük bir fincana 30 ml beyaz çikolata sosu koy.", en: "Put 30 ml of white chocolate sauce in a small cup." }, "cup", "milk", 30),
  "milk",
);
const WHITE_ITEMS = ingredientsFor([{ itemId: "beyaz-cikolata-sosu", amount: { tr: "30 ml", en: "30 ml" } }]);
const MINT = icedMochaSteps(
  // İki malzeme birlikte konur: sayaç yok.
  putStep({ tr: "Küçük bir fincana 20–30 ml çikolata sosu ve 15 ml nane şurubu koy.", en: "Put 20–30 ml of chocolate sauce and 15 ml of mint syrup in a small cup." }, "cup", "chocolate"),
  "chocolate",
);
const MINT_ITEMS = ingredientsFor([CHOCOLATE_SAUCE, { itemId: "nane-surubu", amount: { tr: "15 ml", en: "15 ml" } }]);

export const icedMocha: Recipe = {
  id: "iced-mocha",
  name: { tr: "Iced Mocha", en: "Iced Mocha" },
  description: { tr: "Çikolatalı espressonun buzlu soğuk sütle buluştuğu tatlı, serin bir kahve.", en: "A sweet, cool coffee: chocolate espresso over iced cold milk." },
  photo: require("../../../assets/photos/iced-mocha.webp"),
  category: "kahve",
  tags: ["soguk", "tatli", "sutlu"],
  profile: { strength: 1, sweetness: 2, milkiness: 3 },
  servingMl: 330,
  methods: [
    {
      id: "makine",
      label: { tr: "Espresso makinesiyle", en: "With an espresso machine" },
      equipment: [
        { itemId: "espresso-makinesi" },
        { itemId: "terazi", optional: true },
        { itemId: "bardak" },
        { itemId: "fincan" },
      ],
      ingredients: BASE_ITEMS.makine,
      steps: BASE.makine,
    },
    {
      id: "moka",
      label: { tr: "Moka pot ile", en: "With a moka pot" },
      equipment: [
        { itemId: "moka-pot" },
        { itemId: "terazi", optional: true },
        { itemId: "bardak" },
        { itemId: "fincan" },
      ],
      ingredients: BASE_ITEMS.moka,
      steps: BASE.moka,
    },
  ],
  aromas: [
    { id: "bitter", label: { tr: "Bitter", en: "Dark" } },
    {
      id: "beyaz-cikolata",
      label: { tr: "Beyaz çikolata", en: "White chocolate" },
      sweetness: 2,
      methods: { makine: { ingredients: WHITE_ITEMS.makine, steps: WHITE.makine }, moka: { ingredients: WHITE_ITEMS.moka, steps: WHITE.moka } },
    },
    {
      id: "nane",
      label: { tr: "Nane", en: "Mint" },
      sweetness: 2,
      methods: { makine: { ingredients: MINT_ITEMS.makine, steps: MINT.makine }, moka: { ingredients: MINT_ITEMS.moka, steps: MINT.moka } },
    },
  ],
};
