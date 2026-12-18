import type { Recipe } from "../types";
import { SERVE_STEPS, SUGAR_TIP } from "./turk-kahvesi";

// Sütlü Türk Kahvesi (içerik 2. grup). Değerler tarif-kaynaklari.md §14 K7'den (kullanıcı onaylı, 2026-12-10):
// su yerine 1 fincan (~65–70 ml) soğuk süt, kahve ve şeker Türk kahvesi tabanıyla aynı; bir kez karıştır,
// en kısık ateşte karıştırmadan, kenarlarda köpük kabarınca kaynatmadan al.
export const sutluTurkKahvesi: Recipe = {
  id: "sutlu-turk-kahvesi",
  name: { tr: "Sütlü Türk Kahvesi", en: "Turkish Coffee with Milk" },
  description: {
    tr: "Cezvede su yerine sütle, kısık ateşte köpürtülerek pişen Türk kahvesi.",
    en: "Turkish coffee cooked in a cezve with milk instead of water, slowly, for a thick foam.",
  },
  photo: require("../../../assets/photos/sutlu-turk-kahvesi.webp"),
  category: "kahve",
  tags: ["sutlu"],
  profile: { strength: 2, sweetness: 0, milkiness: 2 },
  servingMl: 70,
  methods: [
    {
      id: "cezve",
      label: { tr: "Cezvede", en: "In a cezve" },
      equipment: [{ itemId: "cezve" }, { itemId: "fincan" }],
      ingredients: [
        { itemId: "turk-kahvesi", amount: { tr: "7 g (1 tepeleme tatlı kaşığı)", en: "7 g (1 heaped dessert spoon)" } },
        { itemId: "sut", amount: { tr: "65–70 ml (1 fincan, soğuk)", en: "65–70 ml (1 cup, cold)" } },
        { itemId: "seker", amount: { tr: "isteğe göre", en: "to taste" }, optional: true },
      ],
      steps: [
        {
          text: { tr: "Cezveye 1 Türk kahvesi fincanı (yaklaşık 65–70 ml) soğuk süt koy.", en: "Pour 1 Turkish coffee cup of cold milk (about 65–70 ml) into the cezve." },
          animation: { type: "pour", vessel: "cezve", params: { liquid: "milk", amount: 70, cold: true } },
        },
        {
          text: { tr: "1 tepeleme tatlı kaşığı (yaklaşık 7 g) çok ince öğütülmüş Türk kahvesi ve isteğe göre şeker ekle.", en: "Add 1 heaped dessert spoon (about 7 g) of very finely ground Turkish coffee and sugar if you like." },
          animation: { type: "pour", vessel: "cezve", params: { liquid: "grounds", base: ["milk"] } },
          tip: {
            tr: `${SUGAR_TIP.tr} Süt hafif tatlı olduğu için şekeri biraz azaltabilirsin.`,
            en: `${SUGAR_TIP.en} Milk is slightly sweet, so you can use a little less.`,
          },
        },
        {
          text: { tr: "Ocağa koymadan önce bir kez karıştır.", en: "Stir once before putting it on the heat." },
          animation: { type: "stir", vessel: "cezve", params: { base: ["brewedCoffee"] } },
        },
        {
          text: { tr: "En kısık ateşte, karıştırmadan pişir.", en: "Cook over the lowest heat without stirring." },
          animation: { type: "steam", vessel: "cezve", params: { base: ["brewedCoffee"] } },
          tip: { tr: "Süt sudan çabuk taşar ve dibi tutar; cezvenin başından ayrılma.", en: "Milk boils over and scorches faster than water; stay by the cezve." },
        },
        {
          text: { tr: "Kenarlarda köpük kabarınca, kaynatmadan ocaktan al.", en: "When the foam rises at the edges, take it off the heat before it boils." },
          animation: { type: "steam", vessel: "cezve", params: { base: ["brewedCoffee", "foam"] } },
          tip: { tr: "Kaynarsa köpük söner.", en: "If it boils, the foam collapses." },
        },
        ...SERVE_STEPS,
      ],
    },
  ],
};
