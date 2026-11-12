import type { Recipe } from "../types";
import { TABLESPOON_TIP } from "./steps";

export const chemex: Recipe = {
  id: "chemex",
  name: { tr: "Chemex", en: "Chemex" },
  description: { tr: "Kalın kâğıt filtresi sayesinde çok berrak, hafif gövdeli bir filtre kahve; iki kişilik.", en: "A very clean, light-bodied filter coffee thanks to its thick paper filter; serves two." },
  photo: require("../../../assets/photos/chemex.webp"),
  tags: ["demleme"],
  profile: { strength: 2, sweetness: 0, milkiness: 0 },
  difficulty: 2,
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
          animation: { type: "pour", vessel: "chemex", params: { liquid: "water" } },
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
          text: { tr: "Kahveyi 60–80 g 94–96°C suyla ıslat ve kabarmasını bekle.", en: "Wet the coffee with 60–80 g of water at 94–96°C and let it bloom." },
          animation: { type: "bloom", vessel: "chemex", params: { amount: 80 } },
          tip: { tr: "Termometren yoksa kaynayan suyu kısa bir süre dinlendir.", en: "No thermometer? Let boiling water rest briefly." },
        },
        {
          text: { tr: "Kalan suyu yavaş ve dairesel dökerek toplam 500 g'a tamamla.", en: "Pour the rest of the water slowly in circles, up to 500 g in total." },
          animation: { type: "pour", vessel: "chemex", params: { liquid: "water", amount: 500, base: ["brewedCoffee"] } },
          tip: { tr: "Terazin yoksa: 500 g su yaklaşık 500 ml.", en: "No scale? 500 g of water is about 500 ml." },
        },
        {
          text: { tr: "Kahvenin süzülmesini bekle; tüm demleme 4–5 dakika sürer.", en: "Let the coffee drain; the whole brew takes 4–5 minutes." },
          animation: { type: "timer", vessel: "chemex", params: { base: ["brewedCoffee"] } },
          timerSec: 300,
        },
      ],
    },
  ],
};
