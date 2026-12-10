import type { LiquidId } from "../../animation/types";
import type { Method, Recipe, Step } from "../types";
import { putStep } from "./aromas";
import { doubleShot, JAR_FROTH_TIP, mokaBrew, mokaPour, THERMOMETER_TIP } from "./steps";

const INTO_CUP = { tr: "Sosun üstüne, fincana", en: "into the cup, over the sauce" };

const SAUCE_STEP: Step = {
  text: { tr: "Fincana 2 yemek kaşığı (yaklaşık 30 ml) çikolata sosu koy.", en: "Put 2 tablespoons (about 30 ml) of chocolate sauce in the cup." },
  animation: { type: "pour", vessel: "cup", params: { liquid: "chocolate", amount: 30, cold: true } },
  tip: { tr: "Sos yerine 20 g bitter çikolata da olur; daha zor erir, ince doğrayıp sıcak kahvede iyice karıştır.", en: "You can use 20 g of dark chocolate instead; it melts less easily, so chop it finely and stir it well into the hot coffee." },
};

const CHOCOLATE_SAUCE = { itemId: "cikolata-sosu", amount: { tr: "30 ml (2 yemek kaşığı)", en: "30 ml (2 tablespoons)" } };
const MILK = { itemId: "sut", amount: { tr: "180–200 ml", en: "180–200 ml" } };

/** Mocha'nın iki yöntemi; aromalar yalnızca sosu (adım, malzeme, sahnedeki katman) değiştirir. */
function mochaSteps(sauce: Step, layer: LiquidId): Record<"makine" | "moka", Step[]> {
  const stir = (coffee: LiquidId): Step => ({
    text: { tr: "Çikolata tamamen eriyene kadar karıştır.", en: "Stir until the chocolate has fully melted." },
    animation: { type: "stir", vessel: "cup", params: { base: [layer, coffee] } },
  });
  return {
    makine: [
      sauce,
      ...doubleShot(INTO_CUP),
      stir("espresso"),
      {
        text: { tr: "180–200 ml sütü 60–65°C'ye ısıtıp köpürt.", en: "Heat 180–200 ml of milk to 60–65°C and froth it." },
        animation: { type: "froth", vessel: "pitcher", params: { amount: 200 } },
        tip: THERMOMETER_TIP,
      },
      {
        text: { tr: "Sütü çikolatalı espressonun üstüne yavaşça dök.", en: "Slowly pour the milk over the chocolate espresso." },
        animation: { type: "pour", vessel: "cup", params: { liquid: "milk", amount: 200, base: [layer, "espresso"] } },
      },
    ],
    moka: [
      ...mokaBrew(),
      sauce,
      mokaPour(INTO_CUP, "cup", [layer]),
      stir("brewedCoffee"),
      {
        text: { tr: "180–200 ml sütü 60–65°C'ye ısıtıp köpürt.", en: "Heat 180–200 ml of milk to 60–65°C and froth it." },
        animation: { type: "froth", vessel: "pitcher", params: { amount: 200 } },
        tip: JAR_FROTH_TIP,
      },
      {
        text: { tr: "Sütü çikolatalı kahvenin üstüne yavaşça dök.", en: "Slowly pour the milk over the chocolate coffee." },
        animation: { type: "pour", vessel: "cup", params: { liquid: "milk", amount: 200, base: [layer, "brewedCoffee"] } },
      },
    ],
  };
}

const MACHINE_COFFEE = { itemId: "filtre-kahve", amount: { tr: "18 g", en: "18 g" } };
const MOKA_COFFEE = [
  { itemId: "filtre-kahve", amount: { tr: "15 g", en: "15 g" } },
  { itemId: "su", amount: { tr: "yaklaşık 150 ml", en: "about 150 ml" } },
];
const ingredientsFor = (sauces: Method["ingredients"]) => ({
  makine: [MACHINE_COFFEE, ...sauces, MILK],
  moka: [...MOKA_COFFEE, ...sauces, MILK],
});

const BASE = mochaSteps(SAUCE_STEP, "chocolate");
const BASE_ITEMS = ingredientsFor([CHOCOLATE_SAUCE]);

// Aromalar (tarif-kaynaklari §13): beyaz çikolata sosu çikolata sosunun yerine geçer (sahnede açık renk katman);
// nane şurubu çikolata sosuna eklenir.
const WHITE = mochaSteps(
  putStep({ tr: "Fincana 2 yemek kaşığı (yaklaşık 30 ml) beyaz çikolata sosu koy.", en: "Put 2 tablespoons (about 30 ml) of white chocolate sauce in the cup." }, "cup", "milk", 30),
  "milk",
);
const WHITE_ITEMS = ingredientsFor([{ itemId: "beyaz-cikolata-sosu", amount: { tr: "30 ml (2 yemek kaşığı)", en: "30 ml (2 tablespoons)" } }]);
const MINT = mochaSteps(
  {
    // İki malzeme birlikte konur: sayaç yok.
    ...putStep({ tr: "Fincana 2 yemek kaşığı (yaklaşık 30 ml) çikolata sosu ve 15 ml nane şurubu koy.", en: "Put 2 tablespoons (about 30 ml) of chocolate sauce and 15 ml of mint syrup in the cup." }, "cup", "chocolate"),
    tip: SAUCE_STEP.tip,
  },
  "chocolate",
);
const MINT_ITEMS = ingredientsFor([CHOCOLATE_SAUCE, { itemId: "nane-surubu", amount: { tr: "15 ml", en: "15 ml" } }]);

export const mocha: Recipe = {
  id: "mocha",
  name: { tr: "Mocha", en: "Mocha" },
  description: { tr: "Espresso, çikolata ve sıcak sütün buluştuğu tatlı bir kahve.", en: "A sweet coffee bringing together espresso, chocolate and steamed milk." },
  photo: require("../../../assets/photos/mocha.webp"),
  category: "kahve",
  tags: ["tatli", "sutlu"],
  profile: { strength: 1, sweetness: 2, milkiness: 3 },
  servingMl: 270,
  methods: [
    {
      id: "makine",
      label: { tr: "Espresso makinesiyle", en: "With an espresso machine" },
      equipment: [
        { itemId: "espresso-makinesi" },
        { itemId: "sut-kopurtucu" },
        { itemId: "terazi", optional: true },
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
        { itemId: "sut-kopurtucu", optional: true },
        { itemId: "terazi", optional: true },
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
