import type { Recipe } from "../types";
import { tampShot, weighShot } from "./steps";

export const lungo: Recipe = {
  id: "lungo",
  name: { tr: "Lungo", en: "Lungo" },
  description: { tr: "Doppio ile aynı dozdan daha çok suyla çekilen uzun bir espresso.", en: "A long espresso: the same dose as a doppio, pulled with more water." },
  photo: require("../../../assets/photos/lungo.webp"),
  category: "kahve",
  tags: ["sert"],
  profile: { strength: 2, sweetness: 0, milkiness: 0 },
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
        weighShot(18, "coarser"),
        tampShot("double"),
        {
          text: { tr: "30–40 saniye içinde yaklaşık 54 g lungo al.", en: "Pull about 54 g of lungo in 30–40 seconds." },
          animation: { type: "extract", vessel: "machine", params: { amount: 54 } },
          timerSec: 40,
          tip: { tr: "Lungo, Doppio ile aynı dozdan (18 g) daha çok suyla çekilir; kahve biraz daha iri öğütülür.", en: "Lungo uses the same dose as a doppio (18 g) with more water, so the grind is slightly coarser." },
        },
      ],
    },
  ],
};
