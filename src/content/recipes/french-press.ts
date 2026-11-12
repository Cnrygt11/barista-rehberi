import type { Recipe } from "../types";

export const frenchPress: Recipe = {
  id: "french-press",
  name: { tr: "French Press", en: "French Press" },
  description: { tr: "Gövdesi dolgun, yumuşak içimli bir demleme kahvesi.", en: "A full-bodied, smooth-drinking brewed coffee." },
  photo: require("../../../assets/photos/french-press.png"),
  tags: ["demleme"],
  profile: { strength: 2, sweetness: 0, milkiness: 0 },
  difficulty: 1,
  servingMl: 450,
  methods: [
    {
      id: "press",
      label: { tr: "French Press ile", en: "With a French press" },
      equipment: [
        { itemId: "french-press" },
        { itemId: "su-isiticisi" },
        { itemId: "kahve-degirmeni" },
        { itemId: "terazi", optional: true },
      ],
      ingredients: [
        { itemId: "kahve-cekirdegi", amount: { tr: "30 g", en: "30 g" } },
        { itemId: "su", amount: { tr: "450 ml", en: "450 ml" } },
      ],
      steps: [
        {
          text: { tr: "30 g kahve çekirdeğini iri öğüt.", en: "Grind 30 g of coffee beans coarse." },
          animation: { type: "grind", vessel: "grinder", params: { amount: 30 } },
          tip: { tr: "Terazin yoksa: 1 ölçü kaşığı yaklaşık 7 g.", en: "No scale? One coffee scoop is about 7 g." },
        },
        {
          text: { tr: "Kahveyi presse koy ve 93–96°C'deki suyu ekle.", en: "Put the coffee in the press and add water at 93–96°C." },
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
