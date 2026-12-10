import type { Recipe } from "../types";
import { BREW_WATER_TIP, TABLESPOON_TIP } from "./steps";

export const chemex: Recipe = {
  id: "chemex",
  name: { tr: "Chemex", en: "Chemex" },
  description: { tr: "Kalın kâğıt filtresi sayesinde çok berrak, hafif gövdeli bir filtre kahve; iki kişilik.", en: "A very clean, light-bodied filter coffee thanks to its thick paper filter; serves two." },
  photo: require("../../../assets/photos/chemex.webp"),
  category: "kahve",
  tags: ["demleme"],
  profile: { strength: 2, sweetness: 0, milkiness: 0 },
  servingMl: 500,
  methods: [
    {
      id: "chemex",
      label: { tr: "Chemex ile", en: "With a Chemex" },
      equipment: [
        { itemId: "chemex" },
        { itemId: "su-isiticisi" },
        { itemId: "terazi", optional: true },
        { itemId: "fincan" },
      ],
      ingredients: [
        { itemId: "filtre-kahve", amount: { tr: "30 g (orta-iri)", en: "30 g (medium-coarse)" } },
        { itemId: "su", amount: { tr: "500 g + filtreyi ıslatmak için", en: "500 g + extra to rinse the filter" } },
      ],
      steps: [
        {
          text: { tr: "Kâğıt filtreyi, kalın (üç katlı) tarafı ağız kısmına gelecek şekilde yerleştir.", en: "Place the paper filter with its thick (three-layer) side toward the spout." },
          // Kuru filtre: boş, durağan Chemex (su yok).
          animation: { type: "timer", vessel: "chemex", params: { base: [], still: true } },
        },
        {
          text: { tr: "Filtreyi sıcak suyla ıslat ve bu suyu dök.", en: "Rinse the filter with hot water and discard the water." },
          animation: { type: "pour", vessel: "chemex", params: { liquid: "water" } },
        },
        {
          text: { tr: "30 g orta-iri öğütülmüş kahveyi filtreye koy ve yüzeyi düzleştir.", en: "Add 30 g of medium-coarse ground coffee to the filter and level the bed." },
          animation: { type: "pour", vessel: "chemex", params: { liquid: "grounds", amount: 30 } },
          tip: TABLESPOON_TIP,
        },
        {
          text: { tr: "Kahveyi 60–80 g 94–96°C suyla ıslat ve 30–45 saniye kabarmasını bekle.", en: "Wet the coffee with 60–80 g of water at 94–96°C and let it bloom for 30–45 seconds." },
          animation: { type: "bloom", vessel: "chemex", params: { amount: 80 } },
          timerSec: 45,
          tip: BREW_WATER_TIP,
        },
        {
          text: { tr: "Kalan suyu yavaş ve dairesel dökerek toplam 500 g'a tamamla.", en: "Pour the rest of the water slowly in circles, up to 500 g in total." },
          animation: { type: "pour", vessel: "chemex", params: { liquid: "water", amount: 500, base: ["brewedCoffee"] } },
          tip: { tr: "Terazin yoksa 500 ml suyu önce bir ölçü kabında ölç ve oradan dök; ön demlemede kahveyi ancak ıslatacak kadar su kullan.", en: "No scale? Measure 500 ml of water in a measuring jug first and pour from it; for the bloom, use just enough to wet the coffee." },
        },
        {
          text: { tr: "Kahve tamamen süzülene kadar bekle.", en: "Wait until the coffee has fully drained." },
          animation: { type: "timer", vessel: "chemex", params: { base: ["brewedCoffee"], still: true } },
          tip: { tr: "Ön demleme dahil tüm demleme 4–5 dakika sürer.", en: "The whole brew, bloom included, takes 4–5 minutes." },
        },
      ],
    },
  ],
};
