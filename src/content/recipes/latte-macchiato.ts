import type { Recipe } from "../types";
import { doubleShot, JAR_FROTH_TIP, mokaBrew, THERMOMETER_TIP } from "./steps";

const LAYER_TIP = {
  tr: "Ne kadar yavaş dökersen katmanlar o kadar belirgin olur.",
  en: "The slower you pour, the clearer the layers.",
};

export const latteMacchiato: Recipe = {
  id: "latte-macchiato",
  name: { tr: "Latte Macchiato", en: "Latte Macchiato" },
  description: { tr: "Uzun bardakta süt, espresso ve köpükten oluşan katmanlı bir kahve.", en: "A layered drink of milk, espresso and foam in a tall glass." },
  photo: require("../../../assets/photos/latte-macchiato.webp"),
  category: "kahve",
  tags: ["sutlu"],
  profile: { strength: 1, sweetness: 1, milkiness: 3 },
  servingMl: 240,
  methods: [
    {
      id: "makine",
      label: { tr: "Espresso makinesiyle", en: "With an espresso machine" },
      equipment: [
        { itemId: "espresso-makinesi" },
        { itemId: "sut-kopurtucu" },
        { itemId: "terazi", optional: true },
        { itemId: "bardak" },
        { itemId: "fincan" },
      ],
      ingredients: [
        { itemId: "filtre-kahve", amount: { tr: "18 g", en: "18 g" } },
        { itemId: "sut", amount: { tr: "yaklaşık 200 ml", en: "about 200 ml" } },
      ],
      steps: [
        {
          text: { tr: "Yaklaşık 200 ml sütü 65°C'ye ısıtıp bol köpürt.", en: "Heat about 200 ml of milk to 65°C and froth it generously." },
          animation: { type: "froth", vessel: "pitcher", params: { amount: 200 } },
          tip: THERMOMETER_TIP,
        },
        {
          text: { tr: "Sütü ve köpüğü uzun bir cam bardağa dök, biraz beklet.", en: "Pour the milk and foam into a tall glass and let it settle briefly." },
          animation: { type: "pour", vessel: "glass", params: { liquid: "milk", amount: 200 } },
          tip: { tr: "Beklerken süt ve köpük ayrışır; espresso aralarında katman oluşturur.", en: "While it rests, the milk and foam separate, so the espresso can form a layer between them." },
        },
        ...doubleShot({ tr: "Küçük bir fincana", en: "into a small cup" }),
        {
          text: { tr: "Espressoyu köpüğün ortasından çok yavaş dök.", en: "Pour the espresso very slowly through the center of the foam." },
          animation: { type: "pour", vessel: "glass", params: { liquid: "espresso", amount: 36, base: ["milk", "foam"], under: true } },
          tip: LAYER_TIP,
        },
      ],
    },
    {
      id: "moka",
      label: { tr: "Moka pot ile", en: "With a moka pot" },
      equipment: [
        { itemId: "moka-pot" },
        { itemId: "sut-kopurtucu", optional: true },
        { itemId: "terazi", optional: true },
        { itemId: "bardak" },
      ],
      ingredients: [
        { itemId: "filtre-kahve", amount: { tr: "15 g", en: "15 g" } },
        { itemId: "su", amount: { tr: "yaklaşık 150 ml", en: "about 150 ml" } },
        { itemId: "sut", amount: { tr: "yaklaşık 200 ml", en: "about 200 ml" } },
      ],
      steps: [
        ...mokaBrew(),
        {
          text: { tr: "Yaklaşık 200 ml sütü 65°C'ye ısıtıp bol köpürt.", en: "Heat about 200 ml of milk to 65°C and froth it generously." },
          animation: { type: "froth", vessel: "pitcher", params: { amount: 200 } },
          tip: JAR_FROTH_TIP,
        },
        {
          text: { tr: "Sütü ve köpüğü uzun bir cam bardağa dök, biraz beklet.", en: "Pour the milk and foam into a tall glass and let it settle briefly." },
          animation: { type: "pour", vessel: "glass", params: { liquid: "milk", amount: 200 } },
        },
        {
          text: { tr: "Yaklaşık 60 ml moka kahvesini köpüğün ortasından çok yavaş dök.", en: "Pour about 60 ml of moka coffee very slowly through the center of the foam." },
          animation: { type: "pour", vessel: "glass", params: { liquid: "brewedCoffee", amount: 60, base: ["milk", "foam"], under: true } },
          tip: LAYER_TIP,
        },
      ],
    },
  ],
};
