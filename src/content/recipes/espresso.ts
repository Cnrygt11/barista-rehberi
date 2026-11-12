import type { Recipe } from "../types";

export const espresso: Recipe = {
  id: "espresso",
  name: { tr: "Espresso", en: "Espresso" },
  description: { tr: "Yoğun, kalın kremalı ve küçük hacimli bir kahve.", en: "A strong, small-volume coffee with a thick layer of crema." },
  photo: require("../../../assets/photos/espresso.png"),
  tags: ["sert"],
  profile: { strength: 3, sweetness: 0, milkiness: 0 },
  difficulty: 2,
  servingMl: 18,
  methods: [
    {
      id: "makine",
      label: { tr: "Espresso makinesiyle", en: "With an espresso machine" },
      equipment: [
        { itemId: "espresso-makinesi" },
        { itemId: "terazi", optional: true },
        { itemId: "fincan" },
      ],
      ingredients: [{ itemId: "filtre-kahve", amount: { tr: "9 g", en: "9 g" } }],
      steps: [
        {
          text: { tr: "9 g ince öğütülmüş kahve tart.", en: "Weigh out 9 g of finely ground coffee." },
          animation: { type: "grind", vessel: "grinder", params: { amount: 9 } },
          tip: { tr: "Terazin yoksa: 1 düz yemek kaşığı yaklaşık 5 g.", en: "No scale? 1 level tablespoon is about 5 g." },
        },
        {
          text: { tr: "Kahveyi tek shot sepetine koy, yüzeyi düzleştirip sıkıca bastır (tamp).", en: "Put the coffee in the single-shot basket, level the surface and tamp it down firmly." },
          animation: { type: "press", vessel: "machine", params: { base: ["grounds"] } },
          tip: { tr: "Tek dozu çift sepette çekersen shot sulu ve acı olur.", en: "A single dose in a double basket gives a watery, bitter shot." },
        },
        {
          text: { tr: "25–30 saniye içinde yaklaşık 18 g espresso al.", en: "Pull about 18 g of espresso in 25–30 seconds." },
          animation: { type: "extract", vessel: "machine", params: { amount: 18 } },
          timerSec: 30,
          tip: { tr: "Çok hızlı akıyorsa daha ince, çok yavaş akıyorsa daha kalın öğüt dene.", en: "If it runs too fast, try a finer grind; if it runs too slow, try a coarser one." },
        },
      ],
    },
  ],
};
