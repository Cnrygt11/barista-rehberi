import type { Recipe } from "../types";
import { doubleShot, JAR_FROTH_TIP, mokaBrew, mokaPour, THERMOMETER_TIP } from "./steps";

const INTO_CUP = { tr: "Espresso fincanına", en: "into an espresso cup" };

export const espressoMacchiato: Recipe = {
  id: "espresso-macchiato",
  name: { tr: "Espresso Macchiato", en: "Espresso Macchiato" },
  description: { tr: "Bir kaşık süt köpüğüyle \"lekelenmiş\" espresso; sütlü kahvelerin en küçüğü.", en: "Espresso \"stained\" with a spoonful of milk foam; the smallest of the milk drinks." },
  photo: require("../../../assets/photos/espresso-macchiato.webp"),
  category: "kahve",
  tags: ["sutlu"],
  profile: { strength: 3, sweetness: 0, milkiness: 1 },
  servingMl: 45,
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
      ingredients: [
        { itemId: "filtre-kahve", amount: { tr: "18 g", en: "18 g" } },
        { itemId: "sut", amount: { tr: "biraz (köpük için)", en: "a little (for foam)" } },
      ],
      steps: [
        ...doubleShot(INTO_CUP),
        {
          text: { tr: "Biraz sütü 60–65°C'ye ısıtıp köpürt.", en: "Heat a little milk to 60–65°C and froth it." },
          // "Biraz süt" (kaynak: 1–2 tatlı kaşığı köpük): miktar sayaçla gösterilmez.
          animation: { type: "froth", vessel: "pitcher" },
          tip: THERMOMETER_TIP,
        },
        {
          text: { tr: "Espressonun ortasına 1–2 tatlı kaşığı süt köpüğü koy.", en: "Spoon 1–2 dessert spoons of milk foam onto the center of the espresso." },
          animation: { type: "pour", vessel: "demitasse", params: { liquid: "foam", base: ["espresso"] } },
        },
      ],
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
      ingredients: [
        { itemId: "filtre-kahve", amount: { tr: "15 g", en: "15 g" } },
        { itemId: "su", amount: { tr: "yaklaşık 150 ml", en: "about 150 ml" } },
        { itemId: "sut", amount: { tr: "biraz (köpük için)", en: "a little (for foam)" } },
      ],
      steps: [
        ...mokaBrew(),
        {
          text: { tr: "Biraz sütü 60–65°C'ye ısıtıp köpürt.", en: "Heat a little milk to 60–65°C and froth it." },
          // "Biraz süt" (kaynak: 1–2 tatlı kaşığı köpük): miktar sayaçla gösterilmez.
          animation: { type: "froth", vessel: "pitcher" },
          tip: JAR_FROTH_TIP,
        },
        mokaPour(INTO_CUP, "demitasse"),
        {
          text: { tr: "Kahvenin ortasına 1–2 tatlı kaşığı süt köpüğü koy.", en: "Spoon 1–2 dessert spoons of milk foam onto the center of the coffee." },
          animation: { type: "pour", vessel: "demitasse", params: { liquid: "foam", base: ["brewedCoffee"] } },
        },
      ],
    },
  ],
};
