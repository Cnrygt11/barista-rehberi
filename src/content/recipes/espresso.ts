import type { Recipe } from "../types";
import { tampShot, weighShot } from "./steps";

export const espresso: Recipe = {
  id: "espresso",
  name: { tr: "Espresso", en: "Espresso" },
  description: { tr: "Yoğun, kalın kremalı ve küçük hacimli bir kahve.", en: "A strong, small-volume coffee with a thick layer of crema." },
  photo: require("../../../assets/photos/espresso.webp"),
  category: "kahve",
  tags: ["sert"],
  profile: { strength: 3, sweetness: 0, milkiness: 0 },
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
        weighShot(9),
        tampShot("single"),
        {
          text: { tr: "25–30 saniye içinde yaklaşık 18 g espresso al.", en: "Pull about 18 g of espresso in 25–30 seconds." },
          animation: { type: "extract", vessel: "machine", params: { amount: 18 } },
          timerSec: 30,
          tip: { tr: "Çok hızlı akıyorsa daha ince, çok yavaş akıyorsa daha iri öğüt dene.", en: "If it runs too fast, try a finer grind; if it runs too slow, try a coarser one." },
        },
      ],
    },
  ],
};
