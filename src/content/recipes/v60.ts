import type { Recipe } from "../types";
import { TABLESPOON_TIP } from "./steps";

export const v60: Recipe = {
  id: "v60",
  name: { tr: "V60", en: "V60" },
  description: { tr: "Konik demlikte, kâğıt filtreden elle dökülerek yapılan temiz ve berrak bir filtre kahve.", en: "A clean, bright filter coffee hand-poured through a paper filter in a cone dripper." },
  photo: require("../../../assets/photos/_yer-tutucu.webp"),
  tags: ["demleme"],
  profile: { strength: 2, sweetness: 0, milkiness: 0 },
  difficulty: 2,
  servingMl: 250,
  methods: [
    {
      id: "v60",
      label: { tr: "V60 ile", en: "With a V60" },
      equipment: [
        { itemId: "v60" },
        { itemId: "su-isiticisi" },
        { itemId: "terazi", optional: true },
        { itemId: "fincan" },
      ],
      ingredients: [
        { itemId: "filtre-kahve", amount: { tr: "15 g (orta-ince)", en: "15 g (medium-fine)" } },
        { itemId: "su", amount: { tr: "250 g + filtreyi ıslatmak için", en: "250 g + extra to rinse the filter" } },
      ],
      steps: [
        {
          text: { tr: "Kâğıt filtreyi V60'a yerleştir, sıcak suyla ıslat ve bu suyu dök.", en: "Place the paper filter in the V60, rinse it with hot water and discard the water." },
          animation: { type: "pour", vessel: "v60", params: { liquid: "water" } },
        },
        {
          text: { tr: "15 g orta-ince öğütülmüş kahveyi filtreye koy ve yüzeyi düzleştir.", en: "Add 15 g of medium-fine ground coffee to the filter and level the bed." },
          animation: { type: "pour", vessel: "v60", params: { liquid: "grounds", amount: 15 } },
          tip: TABLESPOON_TIP,
        },
        {
          text: { tr: "Kahveyi 30 g 92–96°C suyla ıslat ve 30–45 saniye kabarmasını bekle.", en: "Wet the coffee with 30 g of water at 92–96°C and let it bloom for 30–45 seconds." },
          animation: { type: "bloom", vessel: "v60", params: { amount: 30 } },
          timerSec: 45,
          tip: { tr: "Termometren yoksa kaynayan suyu kısa bir süre dinlendir.", en: "No thermometer? Let boiling water rest briefly." },
        },
        {
          text: { tr: "Kalan suyu yavaş ve dairesel dökerek toplam 250 g'a tamamla.", en: "Pour the rest of the water slowly in circles, up to 250 g in total." },
          animation: { type: "pour", vessel: "v60", params: { liquid: "water", amount: 250, base: ["brewedCoffee"] } },
          tip: { tr: "Terazin yoksa 250 ml suyu önce bir ölçü kabında ölç ve oradan dök; ön demlemede kahveyi ancak ıslatacak kadar su kullan.", en: "No scale? Measure 250 ml of water in a measuring jug first and pour from it; for the bloom, use just enough to wet the coffee." },
        },
        {
          text: { tr: "Kahve tamamen süzülene kadar bekle.", en: "Wait until the coffee has fully drained." },
          animation: { type: "bloom", vessel: "v60", params: { amount: 250 } },
          tip: { tr: "Ön demleme dahil tüm demleme yaklaşık 3–3,5 dakika sürer. Çok hızlı süzülüyorsa daha ince, çok yavaş süzülüyorsa daha iri öğüt.", en: "The whole brew, bloom included, takes about 3–3.5 minutes. If it drains too fast, grind finer; if too slow, coarser." },
        },
      ],
    },
  ],
};
