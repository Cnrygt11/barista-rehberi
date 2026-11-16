import type { Recipe, Step } from "../types";
import { doubleShot, mokaBrew, mokaPour } from "./steps";

const ICE_STEP: Step = {
  text: { tr: "Yaklaşık 350 ml'lik bir bardağı buzla doldur.", en: "Fill a glass of about 350 ml with ice." },
  animation: { type: "ice", vessel: "glass" },
};

export const icedAmericano: Recipe = {
  id: "iced-americano",
  name: { tr: "Iced Americano", en: "Iced Americano" },
  description: { tr: "Buz ve soğuk suyla uzatılmış, ferah ve sade bir espresso.", en: "Espresso lengthened with ice and cold water: crisp and simple." },
  photo: require("../../../assets/photos/iced-americano.webp"),
  category: "kahve",
  tags: ["soguk"],
  profile: { strength: 2, sweetness: 0, milkiness: 0 },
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
        { itemId: "su", amount: { tr: "120–180 ml (soğuk)", en: "120–180 ml (cold)" } },
        { itemId: "buz", amount: { tr: "bir bardak dolusu", en: "a glassful" } },
      ],
      steps: [
        ...doubleShot({ tr: "Küçük bir fincana", en: "into a small cup" }),
        ICE_STEP,
        {
          text: { tr: "Buzun üstüne 120–180 ml soğuk su dök.", en: "Pour 120–180 ml of cold water over the ice." },
          // Sayaç aralığın üst sınırına kadar sayar (Americano'daki "120–150 ml" → 150 gibi).
          animation: { type: "pour", vessel: "glass", params: { liquid: "water", amount: 180, base: ["ice"] } },
          tip: { tr: "Buz da eridikçe kahveyi sulandırır; daha sert seversen 120 ml'ye yakın kal.", en: "The ice dilutes the coffee as it melts; stay near 120 ml if you like it stronger." },
        },
        {
          text: { tr: "Espressoyu suyun üstüne dök.", en: "Pour the espresso over the water." },
          animation: { type: "pour", vessel: "glass", params: { liquid: "espresso", amount: 36, base: ["ice", "water"] } },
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
        { itemId: "su", amount: { tr: "yaklaşık 150 ml (oda sıcaklığında) + 120 ml (soğuk)", en: "about 150 ml (room temperature) + 120 ml (cold)" } },
        { itemId: "buz", amount: { tr: "bir bardak dolusu", en: "a glassful" } },
      ],
      steps: [
        ...mokaBrew(),
        ICE_STEP,
        {
          text: { tr: "Buzun üstüne 120 ml soğuk su dök.", en: "Pour 120 ml of cold water over the ice." },
          animation: { type: "pour", vessel: "glass", params: { liquid: "water", amount: 120, base: ["ice"] } },
        },
        mokaPour({ tr: "Suyun üstüne", en: "over the water" }, "glass", ["ice", "water"]),
      ],
    },
  ],
};
