import type { Recipe, Step } from "../types";
import { doubleShot, mokaBrew } from "./steps";

const ICE_STEP: Step = {
  text: { tr: "Uzun bir bardağı buzla doldur.", en: "Fill a tall glass with ice." },
  animation: { type: "ice", vessel: "glass" },
};

const TONIC_STEP: Step = {
  text: { tr: "Buzun üstüne 120 g (yaklaşık 120 ml) tonik dök.", en: "Pour 120 g (about 120 ml) of tonic water over the ice." },
  animation: { type: "pour", vessel: "glass", params: { liquid: "water", amount: 120, base: ["ice"] } },
};

const LAYER_TIP = {
  tr: "Kahveyi biraz soğutursan tonik gazını daha iyi korur; yavaş dökersen katmanlar ayrı kalır.",
  en: "Letting the coffee cool a little keeps the tonic fizzier; pouring slowly keeps the layers apart.",
};

export const espressoTonic: Recipe = {
  id: "espresso-tonic",
  name: { tr: "Espresso Tonic", en: "Espresso Tonic" },
  description: { tr: "Buzlu toniğin üstünde espresso: acımsı, gazlı ve ferah.", en: "Espresso floated over iced tonic: bittersweet, fizzy and refreshing." },
  photo: require("../../../assets/photos/espresso-tonic.webp"),
  category: "kahve",
  tags: ["soguk"],
  profile: { strength: 2, sweetness: 1, milkiness: 0 },
  servingMl: 200,
  methods: [
    {
      id: "makine",
      label: { tr: "Espresso makinesiyle", en: "With an espresso machine" },
      equipment: [
        { itemId: "espresso-makinesi" },
        { itemId: "terazi", optional: true },
        { itemId: "bardak" },
        { itemId: "fincan" },
      ],
      ingredients: [
        { itemId: "filtre-kahve", amount: { tr: "18 g", en: "18 g" } },
        { itemId: "tonik", amount: { tr: "120 g", en: "120 g" } },
        { itemId: "buz", amount: { tr: "bir bardak dolusu", en: "a glassful" } },
      ],
      steps: [
        ...doubleShot({ tr: "Küçük bir fincana", en: "into a small cup" }),
        ICE_STEP,
        TONIC_STEP,
        {
          text: { tr: "Espressoyu toniğin üstüne çok yavaş dök.", en: "Pour the espresso very slowly over the tonic." },
          animation: { type: "pour", vessel: "glass", params: { liquid: "espresso", amount: 36, base: ["ice", "water"] } },
          tip: LAYER_TIP,
        },
      ],
    },
    {
      id: "moka",
      label: { tr: "Moka pot ile", en: "With a moka pot" },
      equipment: [
        { itemId: "moka-pot" },
        { itemId: "terazi", optional: true },
        { itemId: "bardak" },
      ],
      ingredients: [
        { itemId: "filtre-kahve", amount: { tr: "15 g", en: "15 g" } },
        { itemId: "su", amount: { tr: "yaklaşık 150 ml", en: "about 150 ml" } },
        { itemId: "tonik", amount: { tr: "120 g", en: "120 g" } },
        { itemId: "buz", amount: { tr: "bir bardak dolusu", en: "a glassful" } },
      ],
      steps: [
        ...mokaBrew(),
        ICE_STEP,
        TONIC_STEP,
        {
          text: { tr: "Yaklaşık 60 ml moka kahvesini toniğin üstüne çok yavaş dök.", en: "Pour about 60 ml of moka coffee very slowly over the tonic." },
          animation: { type: "pour", vessel: "glass", params: { liquid: "brewedCoffee", amount: 60, base: ["ice", "water"] } },
          tip: LAYER_TIP,
        },
      ],
    },
  ],
};
