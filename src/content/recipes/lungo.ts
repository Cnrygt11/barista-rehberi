import type { Recipe } from "../types";

export const lungo: Recipe = {
  id: "lungo",
  name: { tr: "Lungo", en: "Lungo" },
  description: { tr: "Daha uzun çekilen, daha hafif gövdeli ama daha acı bir espresso.", en: "A longer-pulled espresso: lighter in body but more bitter." },
  photo: require("../../../assets/photos/_yer-tutucu.webp"),
  tags: ["sert"],
  profile: { strength: 2, sweetness: 0, milkiness: 0 },
  difficulty: 2,
  servingMl: 54,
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
          text: { tr: "Espressodan biraz daha iri öğütülmüş 18 g kahve tart.", en: "Weigh out 18 g of coffee ground slightly coarser than for espresso." },
          animation: { type: "grind", vessel: "grinder", params: { amount: 18 } },
          tip: { tr: "Terazin yoksa: 1 düz yemek kaşığı yaklaşık 5 g.", en: "No scale? 1 level tablespoon is about 5 g." },
        },
        {
          text: { tr: "Kahveyi çift shot sepetine koy, yüzeyi düzleştirip sıkıca bastır (tamp).", en: "Put the coffee in the double-shot basket, level the surface and tamp it down firmly." },
          animation: { type: "press", vessel: "machine", params: { base: ["grounds"] } },
        },
        {
          text: { tr: "30–40 saniye içinde yaklaşık 54 g lungo al.", en: "Pull about 54 g of lungo in 30–40 seconds." },
          animation: { type: "extract", vessel: "machine", params: { amount: 54 } },
          timerSec: 40,
          tip: { tr: "Lungo, espressoyla aynı dozdan daha çok suyla çekilir; kahveyi biraz iri öğütmek acılığı azaltır.", en: "Lungo uses the same dose as espresso but more water; a slightly coarser grind keeps the bitterness down." },
        },
      ],
    },
  ],
};
