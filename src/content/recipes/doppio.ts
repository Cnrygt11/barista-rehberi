import type { Recipe } from "../types";
import { tampShot, weighShot } from "./steps";

export const doppio: Recipe = {
  id: "doppio",
  name: { tr: "Doppio", en: "Doppio" },
  description: { tr: "Çift shot espresso: aynı yoğunluk, iki kat hacim.", en: "A double shot of espresso: the same intensity, twice the volume." },
  photo: require("../../../assets/photos/doppio.webp"),
  category: "kahve",
  tags: ["sert"],
  profile: { strength: 3, sweetness: 0, milkiness: 0 },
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
        weighShot(18),
        tampShot("double"),
        {
          text: { tr: "25–30 saniye içinde yaklaşık 36 g espresso al.", en: "Pull about 36 g of espresso in 25–30 seconds." },
          animation: { type: "extract", vessel: "machine", params: { amount: 36 } },
          timerSec: 30,
          tip: { tr: "Çok hızlı akıyorsa daha ince, çok yavaş akıyorsa daha iri öğüt dene.", en: "If it runs too fast, try a finer grind; if it runs too slow, try a coarser one." },
        },
      ],
    },
  ],
};
