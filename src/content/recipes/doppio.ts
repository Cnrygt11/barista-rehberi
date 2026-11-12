import type { Recipe } from "../types";

export const doppio: Recipe = {
  id: "doppio",
  name: { tr: "Doppio", en: "Doppio" },
  description: { tr: "Çift shot espresso: aynı yoğunluk, iki kat hacim.", en: "A double shot of espresso: the same intensity, twice the volume." },
  photo: require("../../../assets/photos/_yer-tutucu.webp"),
  tags: ["sert"],
  profile: { strength: 3, sweetness: 0, milkiness: 0 },
  difficulty: 2,
  servingMl: 36,
  methods: [
    {
      id: "makine",
      label: { tr: "Espresso makinesiyle", en: "With an espresso machine" },
      equipment: [
        { itemId: "espresso-makinesi" },
        { itemId: "terazi", optional: true },
        { itemId: "fincan" },
      ],
      ingredients: [{ itemId: "filtre-kahve", amount: { tr: "18 g", en: "18 g" } }],
      steps: [
        {
          text: { tr: "18 g ince öğütülmüş kahve tart.", en: "Weigh out 18 g of finely ground coffee." },
          animation: { type: "grind", vessel: "grinder", params: { amount: 18 } },
          tip: { tr: "Terazin yoksa: 1 düz yemek kaşığı yaklaşık 5 g.", en: "No scale? 1 level tablespoon is about 5 g." },
        },
        {
          text: { tr: "Kahveyi çift shot sepetine koy, yüzeyi düzleştirip sıkıca bastır (tamp).", en: "Put the coffee in the double-shot basket, level the surface and tamp it down firmly." },
          animation: { type: "press", vessel: "machine", params: { base: ["grounds"] } },
        },
        {
          text: { tr: "25–30 saniye içinde yaklaşık 36 g espresso al.", en: "Pull about 36 g of espresso in 25–30 seconds." },
          animation: { type: "extract", vessel: "machine", params: { amount: 36 } },
          timerSec: 30,
          tip: { tr: "Çok hızlı akıyorsa daha ince, çok yavaş akıyorsa daha kalın öğüt dene.", en: "If it runs too fast, try a finer grind; if it runs too slow, try a coarser one." },
        },
      ],
    },
  ],
};
