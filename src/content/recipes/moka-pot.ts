import type { Recipe } from "../types";
import { mokaBrew } from "./steps";

export const mokaPot: Recipe = {
  id: "moka-pot",
  name: { tr: "Moka Pot", en: "Moka Pot" },
  description: { tr: "Ocakta, buhar basıncıyla demlenen yoğun ve sert bir İtalyan kahvesi.", en: "A strong, intense Italian coffee brewed on the stove with steam pressure." },
  photo: require("../../../assets/photos/moka-pot.webp"),
  category: "kahve",
  tags: ["demleme"],
  profile: { strength: 3, sweetness: 0, milkiness: 0 },
  servingMl: 120,
  methods: [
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
      ],
      steps: [
        ...mokaBrew(),
        {
          text: { tr: "Kahveyi küçük fincanlara dök.", en: "Pour the coffee into small cups." },
          animation: { type: "pour", vessel: "demitasse", params: { liquid: "brewedCoffee" } },
          tip: { tr: "3 fincanlık moka pot yaklaşık 120–130 ml kahve verir.", en: "A 3-cup moka pot makes about 120–130 ml of coffee." },
        },
      ],
    },
  ],
};
