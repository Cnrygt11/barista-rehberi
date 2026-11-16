import type { Recipe } from "../types";
import { tampShot, weighShot } from "./steps";

export const ristretto: Recipe = {
  id: "ristretto",
  name: { tr: "Ristretto", en: "Ristretto" },
  description: { tr: "Doppio ile aynı dozdan daha az suyla çekilen kısa ve yoğun bir shot.", en: "A short, intense shot: the same dose as a doppio, pulled with less water." },
  photo: require("../../../assets/photos/ristretto.webp"),
  category: "kahve",
  tags: ["sert"],
  profile: { strength: 3, sweetness: 0, milkiness: 0 },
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
        weighShot(18, "finer"),
        tampShot("double"),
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
