import type { Recipe } from "../types";

export const ristretto: Recipe = {
  id: "ristretto",
  name: { tr: "Ristretto", en: "Ristretto" },
  description: { tr: "Espressoyla aynı dozdan daha az suyla çekilen kısa ve yoğun bir shot.", en: "A short, intense shot: the same dose as espresso, pulled with less water." },
  photo: require("../../../assets/photos/_yer-tutucu.webp"),
  tags: ["sert"],
  profile: { strength: 3, sweetness: 0, milkiness: 0 },
  difficulty: 3,
  servingMl: 27,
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
          text: { tr: "Espressodan biraz daha ince öğütülmüş 18 g kahve tart.", en: "Weigh out 18 g of coffee ground slightly finer than for espresso." },
          animation: { type: "grind", vessel: "grinder", params: { amount: 18 } },
          tip: { tr: "Terazin yoksa: 1 düz yemek kaşığı yaklaşık 5 g.", en: "No scale? 1 level tablespoon is about 5 g." },
        },
        {
          text: { tr: "Kahveyi çift shot sepetine koy, yüzeyi düzleştirip sıkıca bastır (tamp).", en: "Put the coffee in the double-shot basket, level the surface and tamp it down firmly." },
          animation: { type: "press", vessel: "machine", params: { base: ["grounds"] } },
        },
        {
          text: { tr: "20–25 saniye içinde yaklaşık 27 g ristretto al.", en: "Pull about 27 g of ristretto in 20–25 seconds." },
          animation: { type: "extract", vessel: "machine", params: { amount: 27 } },
          timerSec: 25,
          tip: { tr: "Çok hızlı akıyorsa daha ince öğüt; ristretto espressodan ince öğütme ister.", en: "If it runs too fast, grind finer; ristretto needs a finer grind than espresso." },
        },
      ],
    },
  ],
};
