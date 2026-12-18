// Alkolsüz Mojito (içerik 3. grup, diğer içecekler). Değerler tarif-kaynaklari.md §15 D11'den (kullanıcı onaylı, 2026-12-18):
// IBA (rom çıkarılınca) + BBC Good Food ME + Barschool: ~20 ml lime suyu (1 misket limonu), 8–10 nane yaprağı,
// 2 çay kaşığı şeker bardakta hafifçe ezilir; kırık buz, karıştır, sade sodayla tamamla.
import type { Recipe } from "../types";

export const virginMojito: Recipe = {
  id: "virgin-mojito",
  name: { tr: "Alkolsüz Mojito", en: "Virgin Mojito" },
  description: { tr: "Hafifçe ezilmiş nane, misket limonu ve soda.", en: "Gently muddled mint, lime and soda." },
  photo: require("../../../assets/photos/virgin-mojito.webp"),
  category: "diger",
  tags: ["soguk", "meyveli"],
  profile: { strength: 0, sweetness: 1, milkiness: 0 },
  servingMl: 300,
  methods: [
    {
      id: "bardak",
      label: { tr: "Bardakta", en: "In a glass" },
      equipment: [{ itemId: "havan", optional: true }, { itemId: "narenciye-sikacagi", optional: true }, { itemId: "bardak" }],
      ingredients: [
        { itemId: "misket-limonu", amount: { tr: "1 tane (yaklaşık 20 ml suyu)", en: "1 (about 20 ml of juice)" } },
        { itemId: "taze-nane", amount: { tr: "8–10 yaprak", en: "8–10 leaves" } },
        { itemId: "seker", amount: { tr: "2 çay kaşığı", en: "2 teaspoons" } },
        { itemId: "buz", amount: { tr: "kırık buz, bardağı dolduracak kadar", en: "crushed ice, enough to fill the glass" } },
        { itemId: "maden-suyu", amount: { tr: "bardağı tamamlayacak kadar", en: "enough to top up the glass" } },
      ],
      steps: [
        {
          text: { tr: "Misket limonunu ikiye kes ve suyunu uzun bir bardağa sık (yaklaşık 20 ml).", en: "Cut the lime in half and squeeze its juice into a tall glass (about 20 ml)." },
          animation: { type: "squeeze", vessel: "glass", params: { liquid: "lemonade", amount: 20 } },
        },
        {
          text: {
            tr: "8–10 nane yaprağını ve 2 çay kaşığı şekeri ekle; kaşık sapıyla hafifçe bastırıp çevirerek ez, yaprakları yırtma.",
            en: "Add 8–10 mint leaves and 2 teaspoons of sugar; press and twist gently with the handle of a spoon, without tearing the leaves.",
          },
          animation: { type: "squeeze", vessel: "glass", params: { liquid: "syrup", base: ["lemonade"] } },
          tip: {
            tr: "Naneyi ez ama öğütme; fazla ezilirse acı bir tat verir. Havanın yoksa kaşık sapı ya da merdanenin ucu iş görür.",
            en: "Muddle the mint, don't grind it; overworked leaves taste bitter. No muddler? A spoon handle or the end of a rolling pin does the job.",
          },
        },
        {
          text: { tr: "Bardağı kırık buzla doldur.", en: "Fill the glass with crushed ice." },
          animation: { type: "ice", vessel: "glass", params: { base: ["lemonade", "syrup"] } },
          tip: {
            tr: "Kırık buzun yoksa buz küplerini temiz bir beze sarıp düz, ağır bir şeyle kır.",
            en: "No crushed ice? Wrap ice cubes in a clean cloth and crack them with something flat and heavy.",
          },
        },
        {
          text: { tr: "Naneyi dipten yukarı taşıyarak karıştır.", en: "Stir, lifting the mint up from the bottom." },
          animation: { type: "stir", vessel: "glass", params: { base: ["lemonade", "syrup"] } },
        },
        {
          text: { tr: "Bardağı sade sodayla tamamla.", en: "Top up the glass with sparkling water." },
          animation: { type: "pour", vessel: "glass", params: { liquid: "water", base: ["lemonade", "syrup", "ice"], cold: true } },
        },
      ],
    },
  ],
};
