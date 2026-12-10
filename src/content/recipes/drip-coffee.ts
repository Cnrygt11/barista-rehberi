import type { Recipe } from "../types";
import { TABLESPOON_TIP } from "./steps";

// Filtre Kahve (içerik 2. grup). Değerler tarif-kaynaklari.md §14 K3'ten (kullanıcı onaylı, 2026-12-10):
// 40 g orta öğütülmüş kahve + 600 ml soğuk su (~1:15), 2 fincanlık; ~4 dk.
export const dripCoffee: Recipe = {
  id: "drip-coffee",
  name: { tr: "Filtre Kahve", en: "Drip Coffee" },
  description: {
    tr: "Filtre kahve makinesinde, tartılmış oranla demlenen günlük kahve. Tarif 2 fincanlık.",
    en: "Everyday coffee brewed in a drip machine with a weighed ratio. Makes 2 cups.",
  },
  photo: require("../../../assets/photos/_yer-tutucu.webp"),
  category: "kahve",
  tags: ["demleme"],
  profile: { strength: 2, sweetness: 0, milkiness: 0 },
  // Chemex gibi toplam (2 fincan; tarif-kaynaklari §14 Porsiyon).
  servingMl: 600,
  methods: [
    {
      id: "filtre-makinesi",
      label: { tr: "Filtre kahve makinesiyle", en: "With a drip coffee maker" },
      equipment: [{ itemId: "filtre-kahve-makinesi" }, { itemId: "terazi", optional: true }, { itemId: "fincan" }],
      ingredients: [
        { itemId: "filtre-kahve", amount: { tr: "40 g (orta)", en: "40 g (medium)" } },
        { itemId: "su", amount: { tr: "600 ml (soğuk)", en: "600 ml (cold)" } },
      ],
      steps: [
        {
          text: { tr: "Makinenin haznesine 600 ml soğuk su koy.", en: "Fill the machine's reservoir with 600 ml of cold water." },
          animation: { type: "pour", vessel: "dripper", params: { liquid: "water", cold: true } },
          tip: {
            tr: "Makinedeki fincan çizgileri genelde 125–150 ml'dir; suyu ölçmek ya da tartmak daha doğru.",
            en: "The cup marks on a machine are usually 125–150 ml; measuring or weighing the water is more accurate.",
          },
        },
        {
          text: { tr: "Kâğıt filtreyi yerleştir.", en: "Put the paper filter in place." },
          // Kuru filtre: su dökülmez, kap boş (Chemex'in filtre adımı gibi).
          animation: { type: "timer", vessel: "dripper", params: { base: [], still: true } },
          tip: {
            tr: "Filtreyi önce sıcak suyla ıslatıp suyunu dökersen kâğıt tadı gider.",
            en: "Rinsing the filter with hot water first, then discarding the water, removes the paper taste.",
          },
        },
        {
          text: { tr: "40 g orta öğütülmüş kahveyi filtreye koy, sepeti hafifçe sallayarak yüzeyi düzleştir.", en: "Add 40 g of medium-ground coffee to the filter and gently shake the basket to level it." },
          animation: { type: "pour", vessel: "dripper", params: { liquid: "grounds", amount: 40 } },
          tip: { tr: `${TABLESPOON_TIP.tr} Orta öğütme kum dokusundadır.`, en: `${TABLESPOON_TIP.en} A medium grind feels like sand.` },
        },
        {
          text: { tr: "Makineyi çalıştır ve demleme bitene kadar bekle (yaklaşık 4 dakika).", en: "Start the machine and wait until it finishes brewing (about 4 minutes)." },
          animation: { type: "timer", vessel: "dripper", params: { base: ["brewedCoffee"] } },
          timerSec: 240,
        },
        {
          text: { tr: "Sürahiyi hafifçe çevirip kahveyi fincanlara paylaştır.", en: "Give the carafe a gentle swirl and share the coffee between the cups." },
          animation: { type: "pour", vessel: "cup", params: { liquid: "brewedCoffee" } },
          tip: {
            tr: "Isıtıcı plakada yarım saatten uzun bekleyen kahve acılaşır; hemen iç ya da termosa al.",
            en: "Coffee left on the hot plate for more than half an hour turns bitter; drink it fresh or move it to a thermos.",
          },
        },
      ],
    },
  ],
};
