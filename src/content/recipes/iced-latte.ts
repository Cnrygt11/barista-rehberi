import type { Recipe, Step } from "../types";
import { doubleShot, mokaBrew, mokaPour } from "./steps";

const ICE_STEP: Step = {
  text: { tr: "350–400 ml'lik bir bardağı yarısı ile üçte ikisi arasında buzla doldur.", en: "Fill a 350–400 ml glass between half and two-thirds full with ice." },
  animation: { type: "ice", vessel: "glass" },
};

const MILK_STEP: Step = {
  text: { tr: "Buzun üstüne 150 ml soğuk süt dök.", en: "Pour 150 ml of cold milk over the ice." },
  animation: { type: "pour", vessel: "glass", params: { liquid: "milk", amount: 150, base: ["ice"] } },
};

export const icedLatte: Recipe = {
  id: "iced-latte",
  name: { tr: "Iced Latte", en: "Iced Latte" },
  description: { tr: "Buzlu soğuk sütün üstüne dökülen espresso: serin ve yumuşak.", en: "Espresso poured over iced cold milk: cool and smooth." },
  photo: require("../../../assets/photos/iced-latte.webp"),
  tags: ["soguk", "sutlu"],
  profile: { strength: 1, sweetness: 1, milkiness: 3 },
  difficulty: 2,
  servingMl: 300,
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
        { itemId: "sut", amount: { tr: "150 ml (soğuk)", en: "150 ml (cold)" } },
        { itemId: "buz", amount: { tr: "bardağın yarısı–üçte ikisi", en: "half to two-thirds of the glass" } },
      ],
      steps: [
        ...doubleShot({ tr: "Küçük bir fincana", en: "into a small cup" }),
        ICE_STEP,
        MILK_STEP,
        {
          text: { tr: "Espressoyu sütün üstüne yavaşça dök.", en: "Slowly pour the espresso over the milk." },
          animation: { type: "pour", vessel: "glass", params: { liquid: "espresso", amount: 36, base: ["ice", "milk"] } },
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
      ],
      ingredients: [
        { itemId: "filtre-kahve", amount: { tr: "15 g", en: "15 g" } },
        { itemId: "su", amount: { tr: "yaklaşık 150 ml", en: "about 150 ml" } },
        { itemId: "sut", amount: { tr: "150 ml (soğuk)", en: "150 ml (cold)" } },
        { itemId: "buz", amount: { tr: "bardağın yarısı–üçte ikisi", en: "half to two-thirds of the glass" } },
      ],
      steps: [
        ...mokaBrew(),
        ICE_STEP,
        MILK_STEP,
        mokaPour({ tr: "Sütün üstüne yavaşça", en: "slowly over the milk" }, "glass", ["ice", "milk"]),
      ],
    },
  ],
};
