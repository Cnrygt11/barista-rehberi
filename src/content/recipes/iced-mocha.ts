import type { Recipe, Step } from "../types";
import { doubleShot, mokaBrew, mokaPour } from "./steps";

const SAUCE_STEP: Step = {
  text: { tr: "Küçük bir fincana 20–30 ml çikolata sosu koy.", en: "Put 20–30 ml of chocolate sauce in a small cup." },
  animation: { type: "pour", vessel: "cup", params: { liquid: "chocolate", amount: 30 } },
};

const ICE_STEP: Step = {
  text: { tr: "350–400 ml'lik bir bardağı yarısı ile üçte ikisi arasında buzla doldur.", en: "Fill a 350–400 ml glass between half and two-thirds full with ice." },
  animation: { type: "ice", vessel: "glass" },
};

const MILK_STEP: Step = {
  text: { tr: "Buzun üstüne 150 ml soğuk süt dök.", en: "Pour 150 ml of cold milk over the ice." },
  animation: { type: "pour", vessel: "glass", params: { liquid: "milk", amount: 150, base: ["ice"] } },
};

export const icedMocha: Recipe = {
  id: "iced-mocha",
  name: { tr: "Iced Mocha", en: "Iced Mocha" },
  description: { tr: "Çikolatalı espressonun buzlu soğuk sütle buluştuğu tatlı, serin bir kahve.", en: "A sweet, cool coffee: chocolate espresso over iced cold milk." },
  photo: require("../../../assets/photos/iced-mocha.webp"),
  tags: ["soguk", "tatli", "sutlu"],
  profile: { strength: 1, sweetness: 2, milkiness: 3 },
  difficulty: 2,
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
      ingredients: [
        { itemId: "filtre-kahve", amount: { tr: "18 g", en: "18 g" } },
        { itemId: "cikolata-sosu", amount: { tr: "20–30 ml", en: "20–30 ml" } },
        { itemId: "sut", amount: { tr: "150 ml (soğuk)", en: "150 ml (cold)" } },
        { itemId: "buz", amount: { tr: "bardağın yarısı–üçte ikisi", en: "half to two-thirds of the glass" } },
      ],
      steps: [
        SAUCE_STEP,
        ...doubleShot({ tr: "Sosun üstüne, fincana", en: "into the cup over the sauce" }),
        {
          text: { tr: "Çikolata eriyene kadar karıştır.", en: "Stir until the chocolate has melted." },
          animation: { type: "stir", vessel: "cup", params: { base: ["chocolate", "espresso"] } },
        },
        ICE_STEP,
        MILK_STEP,
        {
          text: { tr: "Çikolatalı espressoyu sütün üstüne dök.", en: "Pour the chocolate espresso over the milk." },
          animation: { type: "pour", vessel: "glass", params: { liquid: "espresso", amount: 60, base: ["ice", "milk"] } },
        },
      ],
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
      ingredients: [
        { itemId: "filtre-kahve", amount: { tr: "15 g", en: "15 g" } },
        { itemId: "su", amount: { tr: "yaklaşık 150 ml", en: "about 150 ml" } },
        { itemId: "cikolata-sosu", amount: { tr: "20–30 ml", en: "20–30 ml" } },
        { itemId: "sut", amount: { tr: "150 ml (soğuk)", en: "150 ml (cold)" } },
        { itemId: "buz", amount: { tr: "bardağın yarısı–üçte ikisi", en: "half to two-thirds of the glass" } },
      ],
      steps: [
        ...mokaBrew(),
        SAUCE_STEP,
        mokaPour({ tr: "Sosun üstüne, fincana", en: "into the cup over the sauce" }, "cup", ["chocolate"]),
        {
          text: { tr: "Çikolata eriyene kadar karıştır.", en: "Stir until the chocolate has melted." },
          animation: { type: "stir", vessel: "cup", params: { base: ["chocolate", "brewedCoffee"] } },
        },
        ICE_STEP,
        MILK_STEP,
        {
          text: { tr: "Çikolatalı kahveyi sütün üstüne dök.", en: "Pour the chocolate coffee over the milk." },
          animation: { type: "pour", vessel: "glass", params: { liquid: "brewedCoffee", amount: 90, base: ["ice", "milk"] } },
        },
      ],
    },
  ],
};
