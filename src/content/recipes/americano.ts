import type { Recipe } from "../types";
import { mokaBrew, mokaPour, tampShot, weighShot } from "./steps";

export const americano: Recipe = {
  id: "americano",
  name: { tr: "Americano", en: "Americano" },
  description: { tr: "Sıcak suyla uzatılmış espresso: sade, hafif ve uzun içimli.", en: "Espresso lengthened with hot water: simple, lighter and long." },
  photo: require("../../../assets/photos/americano.webp"),
  category: "kahve",
  tags: ["sert"],
  profile: { strength: 2, sweetness: 0, milkiness: 0 },
  servingMl: 180,
  methods: [
    {
      id: "makine",
      label: { tr: "Espresso makinesiyle", en: "With an espresso machine" },
      equipment: [
        { itemId: "espresso-makinesi" },
        { itemId: "su-isiticisi", optional: true },
        { itemId: "terazi", optional: true },
        { itemId: "fincan" },
      ],
      ingredients: [
        { itemId: "filtre-kahve", amount: { tr: "18 g", en: "18 g" } },
        { itemId: "su", amount: { tr: "120–150 ml", en: "120–150 ml" } },
      ],
      steps: [
        weighShot(18),
        tampShot("double"),
        {
          text: { tr: "Fincana 120–150 ml sıcak su koy.", en: "Pour 120–150 ml of hot water into the cup." },
          animation: { type: "pour", vessel: "cup", params: { liquid: "water", amount: 150 } },
          tip: { tr: "Su ısıtıcın yoksa makinenin sıcak su çıkışını kullan.", en: "No kettle? Use the machine's hot water outlet." },
        },
        {
          text: { tr: "Suyun üstüne 25–30 saniyede yaklaşık 36 g espresso al.", en: "Pull about 36 g of espresso over the water in 25–30 seconds." },
          animation: { type: "extract", vessel: "machine", params: { amount: 36 } },
          timerSec: 30,
          tip: { tr: "Su önce konunca espressonun kreması korunur. Tersi de yaygındır.", en: "Water first keeps the espresso's crema intact. The reverse order is also common." },
        },
      ],
    },
    {
      id: "moka",
      label: { tr: "Moka pot ile", en: "With a moka pot" },
      equipment: [
        { itemId: "moka-pot" },
        { itemId: "su-isiticisi", optional: true },
        { itemId: "terazi", optional: true },
        { itemId: "fincan" },
      ],
      ingredients: [
        { itemId: "filtre-kahve", amount: { tr: "15 g", en: "15 g" } },
        { itemId: "su", amount: { tr: "yaklaşık 150 ml + 120 ml", en: "about 150 ml + 120 ml" } },
      ],
      steps: [
        ...mokaBrew(),
        {
          text: { tr: "Fincana 120 ml sıcak su koy.", en: "Pour 120 ml of hot water into the cup." },
          animation: { type: "pour", vessel: "cup", params: { liquid: "water", amount: 120 } },
          tip: { tr: "Su ısıtıcın yoksa suyu ocakta ısıt.", en: "No kettle? Heat the water on the stove." },
        },
        {
          ...mokaPour({ tr: "Suyun üstüne", en: "over the water" }, "cup", ["water"]),
          tip: { tr: "3 fincanlık moka pot 2 fincan Americano'ya yeter.", en: "A 3-cup moka pot makes enough for 2 cups of Americano." },
        },
      ],
    },
  ],
};
