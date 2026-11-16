import type { Recipe } from "../types";
import { doubleShot, mokaBrew, mokaPour } from "./steps";

const INTO_GLASS = { tr: "Küçük bir bardağa", en: "into a small glass" };

export const cortado: Recipe = {
  id: "cortado",
  name: { tr: "Cortado", en: "Cortado" },
  description: { tr: "Espresso ve eşit miktarda ılık sütle yapılan küçük, dengeli bir kahve.", en: "A small, balanced coffee: espresso cut with an equal amount of warm milk." },
  photo: require("../../../assets/photos/cortado.webp"),
  category: "kahve",
  tags: ["sutlu"],
  profile: { strength: 2, sweetness: 1, milkiness: 2 },
  servingMl: 120,
  methods: [
    {
      id: "makine",
      label: { tr: "Espresso makinesiyle", en: "With an espresso machine" },
      equipment: [
        { itemId: "espresso-makinesi" },
        { itemId: "sut-kopurtucu" },
        { itemId: "terazi", optional: true },
        { itemId: "bardak" },
      ],
      ingredients: [
        { itemId: "filtre-kahve", amount: { tr: "18 g", en: "18 g" } },
        { itemId: "sut", amount: { tr: "40–60 ml", en: "40–60 ml" } },
      ],
      steps: [
        ...doubleShot(INTO_GLASS),
        {
          text: { tr: "40–60 ml sütü 54–60°C'ye ılıt; neredeyse hiç köpük oluşturma.", en: "Warm 40–60 ml of milk to 54–60°C, with almost no foam." },
          animation: { type: "froth", vessel: "pitcher", params: { amount: 60 } },
        },
        {
          text: { tr: "Sütü espressonun üstüne dök.", en: "Pour the milk over the espresso." },
          animation: { type: "pour", vessel: "glass", params: { liquid: "milk", amount: 60, base: ["espresso"] } },
          tip: { tr: "Süt ve espresso yaklaşık eşit olmalı; bardak 120 ml civarında.", en: "Milk and espresso should be roughly equal; the glass holds about 120 ml." },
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
        { itemId: "bardak" },
      ],
      ingredients: [
        { itemId: "filtre-kahve", amount: { tr: "15 g", en: "15 g" } },
        { itemId: "su", amount: { tr: "yaklaşık 150 ml", en: "about 150 ml" } },
        { itemId: "sut", amount: { tr: "yaklaşık 60 ml (kahveyle eşit)", en: "about 60 ml (equal to the coffee)" } },
      ],
      steps: [
        ...mokaBrew(),
        {
          text: { tr: "Yaklaşık 60 ml sütü 54–60°C'ye ılıt; neredeyse hiç köpük oluşturma.", en: "Warm about 60 ml of milk to 54–60°C, with almost no foam." },
          animation: { type: "froth", vessel: "pitcher", params: { amount: 60 } },
          tip: { tr: "Köpürtücün yoksa sütü küçük bir tencerede ya da mikrodalgada ılıt; köpürtmen gerekmez.", en: "No frother? Warm the milk in a small pan or the microwave; it doesn't need frothing." },
        },
        mokaPour(INTO_GLASS, "glass"),
        {
          text: { tr: "Sütü kahvenin üstüne dök.", en: "Pour the milk over the coffee." },
          animation: { type: "pour", vessel: "glass", params: { liquid: "milk", amount: 60, base: ["brewedCoffee"] } },
        },
      ],
    },
  ],
};
