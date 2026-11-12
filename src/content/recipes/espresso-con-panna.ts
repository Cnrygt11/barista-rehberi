import type { Recipe } from "../types";
import { doubleShot, mokaBrew, mokaPour } from "./steps";

const CREAM_TIP = {
  tr: "Hazır çırpılmış krema da olur. Sıvı kremayı mikserle ya da çırpma teliyle koyulaşana kadar çırp.",
  en: "Ready-made whipped cream works too. Otherwise whip liquid cream with a mixer or whisk until thick.",
};

export const espressoConPanna: Recipe = {
  id: "espresso-con-panna",
  name: { tr: "Espresso Con Panna", en: "Espresso Con Panna" },
  description: { tr: "Üstüne bir kaşık çırpılmış krema konmuş espresso.", en: "Espresso topped with a spoonful of whipped cream." },
  photo: require("../../../assets/photos/espresso-con-panna.webp"),
  tags: ["tatli"],
  profile: { strength: 3, sweetness: 1, milkiness: 1 },
  difficulty: 1,
  servingMl: 60,
  methods: [
    {
      id: "makine",
      label: { tr: "Espresso makinesiyle", en: "With an espresso machine" },
      equipment: [
        { itemId: "espresso-makinesi" },
        { itemId: "terazi", optional: true },
        { itemId: "fincan" },
      ],
      ingredients: [
        { itemId: "filtre-kahve", amount: { tr: "18 g", en: "18 g" } },
        { itemId: "krema", amount: { tr: "1–2 yemek kaşığı (çırpılmış)", en: "1–2 tablespoons (whipped)" } },
      ],
      steps: [
        ...doubleShot({ tr: "Espresso fincanına", en: "into an espresso cup" }),
        {
          text: { tr: "Espressonun üstüne 1–2 yemek kaşığı çırpılmış krema koy.", en: "Top the espresso with 1–2 tablespoons of whipped cream." },
          animation: { type: "pour", vessel: "demitasse", params: { liquid: "foam", base: ["espresso"] } },
          tip: CREAM_TIP,
        },
      ],
    },
    {
      id: "moka",
      label: { tr: "Moka pot ile", en: "With a moka pot" },
      equipment: [
        { itemId: "moka-pot" },
        { itemId: "terazi", optional: true },
        { itemId: "fincan" },
      ],
      ingredients: [
        { itemId: "filtre-kahve", amount: { tr: "15 g", en: "15 g" } },
        { itemId: "su", amount: { tr: "yaklaşık 150 ml", en: "about 150 ml" } },
        { itemId: "krema", amount: { tr: "1–2 yemek kaşığı (çırpılmış)", en: "1–2 tablespoons (whipped)" } },
      ],
      steps: [
        ...mokaBrew(),
        mokaPour({ tr: "Espresso fincanına", en: "into an espresso cup" }, "demitasse"),
        {
          text: { tr: "Kahvenin üstüne 1–2 yemek kaşığı çırpılmış krema koy.", en: "Top the coffee with 1–2 tablespoons of whipped cream." },
          animation: { type: "pour", vessel: "demitasse", params: { liquid: "foam", base: ["brewedCoffee"] } },
          tip: CREAM_TIP,
        },
      ],
    },
  ],
};
