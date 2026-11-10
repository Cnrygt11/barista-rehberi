import type { Recipe } from "../types";

export const frenchPress: Recipe = {
  id: "french-press",
  name: "French Press",
  description: "Gövdesi dolgun, yumuşak içimli bir demleme kahvesi.",
  photo: require("../../../assets/photos/french-press.png"),
  tags: ["demleme"],
  profile: { strength: 2, sweetness: 0, milkiness: 0 },
  difficulty: 1,
  servingMl: 450,
  methods: [
    {
      id: "press",
      label: "French Press ile",
      equipment: ["french-press", "su-isiticisi", "kahve-degirmeni", "terazi"],
      ingredients: [
        { itemId: "kahve-cekirdegi", amount: "30 g" },
        { itemId: "su", amount: "450 ml" },
      ],
      steps: [
        {
          text: "30 g kahve çekirdeğini iri öğüt.",
          animation: { type: "grind", vessel: "grinder" },
        },
        {
          text: "Kahveyi presse koy ve 93–96°C'deki suyu ekle.",
          animation: { type: "pour", vessel: "frenchPress" },
        },
        {
          text: "Karıştır ve kapağı kapat.",
          animation: { type: "stir", vessel: "frenchPress" },
        },
        {
          text: "4 dakika bekle.",
          animation: { type: "timer", vessel: "frenchPress" },
          timerSec: 240,
        },
        {
          text: "Pistonu yavaşça bastır ve hemen servis et.",
          animation: { type: "press", vessel: "frenchPress" },
          tip: "Bekletirsen kahve acılaşır; hepsini başka bir kaba aktar.",
        },
      ],
    },
  ],
};
