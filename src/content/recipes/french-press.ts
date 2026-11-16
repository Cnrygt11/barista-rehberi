import type { Recipe } from "../types";
import { BREW_WATER_TIP, TABLESPOON_TIP } from "./steps";

export const frenchPress: Recipe = {
  id: "french-press",
  name: { tr: "French Press", en: "French Press" },
  description: { tr: "Gövdesi dolgun, yumuşak içimli bir demleme kahvesi.", en: "A full-bodied, smooth-drinking brewed coffee." },
  photo: require("../../../assets/photos/french-press.webp"),
  category: "kahve",
  tags: ["demleme"],
  profile: { strength: 2, sweetness: 0, milkiness: 0 },
  servingMl: 450,
  methods: [
    {
      id: "press",
      label: { tr: "French Press ile", en: "With a French press" },
      equipment: [
        { itemId: "french-press" },
        { itemId: "su-isiticisi" },
        { itemId: "terazi", optional: true },
      ],
      ingredients: [
        { itemId: "filtre-kahve", amount: { tr: "30 g", en: "30 g" } },
        { itemId: "su", amount: { tr: "450 ml", en: "450 ml" } },
      ],
      steps: [
        {
          text: { tr: "30 g iri öğütülmüş kahve tart.", en: "Weigh out 30 g of coarsely ground coffee." },
          animation: { type: "pour", vessel: "frenchPress", params: { liquid: "grounds", amount: 30 } },
          tip: TABLESPOON_TIP,
        },
        {
          text: { tr: "Kahveyi presse koy ve 450 ml 93–96°C suyu ekle.", en: "Put the coffee in the press and add 450 ml of water at 93–96°C." },
          tip: BREW_WATER_TIP,
          animation: { type: "pour", vessel: "frenchPress", params: { liquid: "water", amount: 450, base: ["grounds"] } },
        },
        {
          text: { tr: "Karıştır ve kapağı kapat.", en: "Stir and put the lid on." },
          animation: { type: "stir", vessel: "frenchPress", params: { base: ["brewedCoffee"] } },
        },
        {
          text: { tr: "4 dakika bekle.", en: "Wait 4 minutes." },
          animation: { type: "timer", vessel: "frenchPress", params: { base: ["brewedCoffee"] } },
          timerSec: 240,
        },
        {
          text: { tr: "Pistonu yavaşça bastır ve hemen servis et.", en: "Slowly press the plunger down and serve immediately." },
          animation: { type: "press", vessel: "frenchPress", params: { base: ["brewedCoffee"] } },
          tip: { tr: "Bekletirsen kahve acılaşır; hepsini başka bir kaba aktar.", en: "If left sitting, the coffee turns bitter; pour it all into another container." },
        },
      ],
    },
  ],
};
