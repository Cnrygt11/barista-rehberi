import type { Recipe } from "../types";
import { doubleShot, JAR_FROTH_TIP, mokaBrew, mokaPour, THERMOMETER_TIP } from "./steps";

const INTO_CUP = { tr: "Fincana", en: "into the cup" };

const FOAM_TIP = {
  tr: "Köpük, içeceğin yaklaşık üçte biri olmalı: üçte bir espresso, üçte bir süt, üçte bir köpük.",
  en: "The foam should be about a third of the drink: one third espresso, one third milk, one third foam.",
};

export const cappuccino: Recipe = {
  id: "cappuccino",
  name: { tr: "Cappuccino", en: "Cappuccino" },
  description: { tr: "Espresso, süt ve kalın, hafif bir köpüğün eşit bölündüğü klasik İtalyan kahvesi.", en: "The Italian classic: espresso, milk and a thick, airy foam in equal parts." },
  photo: require("../../../assets/photos/cappuccino.webp"),
  tags: ["sutlu"],
  profile: { strength: 2, sweetness: 1, milkiness: 2 },
  difficulty: 2,
  servingMl: 180,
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
        { itemId: "sut", amount: { tr: "yaklaşık 120 ml", en: "about 120 ml" } },
      ],
      steps: [
        ...doubleShot(INTO_CUP),
        {
          text: { tr: "Yaklaşık 120 ml sütü 60–65°C'ye ısıt ve kalın, kuru bir köpük oluştur.", en: "Heat about 120 ml of milk to 60–65°C and create a thick, dry foam." },
          animation: { type: "froth", vessel: "pitcher", params: { amount: 120 } },
          tip: THERMOMETER_TIP,
        },
        {
          text: { tr: "Sütü ve köpüğü espressonun üstüne dök.", en: "Pour the milk and foam over the espresso." },
          animation: { type: "pour", vessel: "cup", params: { liquid: "foam", amount: 120, base: ["espresso", "milk"] } },
          tip: FOAM_TIP,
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
        { itemId: "sut", amount: { tr: "yaklaşık 120 ml", en: "about 120 ml" } },
      ],
      steps: [
        ...mokaBrew(),
        {
          text: { tr: "Yaklaşık 120 ml sütü 60–65°C'ye ısıtıp kalın bir köpük oluştur.", en: "Heat about 120 ml of milk to 60–65°C and froth it into a thick foam." },
          animation: { type: "froth", vessel: "pitcher", params: { amount: 120 } },
          tip: JAR_FROTH_TIP,
        },
        mokaPour(INTO_CUP, "cup"),
        {
          text: { tr: "Sütü ve köpüğü kahvenin üstüne dök.", en: "Pour the milk and foam over the coffee." },
          animation: { type: "pour", vessel: "cup", params: { liquid: "foam", amount: 120, base: ["brewedCoffee", "milk"] } },
          tip: FOAM_TIP,
        },
      ],
    },
  ],
};
