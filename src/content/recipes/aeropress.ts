import type { Recipe } from "../types";

export const aeropress: Recipe = {
  id: "aeropress",
  name: { tr: "AeroPress", en: "AeroPress" },
  description: { tr: "Kısa demlenip pistonla bastırılan, yumuşak ve dolgun bir kahve.", en: "A short steep pressed through a filter: smooth and full-bodied." },
  photo: require("../../../assets/photos/aeropress.webp"),
  category: "kahve",
  tags: ["demleme"],
  profile: { strength: 2, sweetness: 0, milkiness: 0 },
  servingMl: 200,
  methods: [
    {
      id: "aeropress",
      label: { tr: "AeroPress ile", en: "With an AeroPress" },
      equipment: [
        { itemId: "aeropress" },
        { itemId: "su-isiticisi" },
        { itemId: "terazi", optional: true },
        { itemId: "fincan" },
      ],
      ingredients: [
        { itemId: "filtre-kahve", amount: { tr: "16–18 g (orta öğütme)", en: "16–18 g (medium grind)" } },
        { itemId: "su", amount: { tr: "\"4\" çizgisine kadar", en: "up to the \"4\" mark" } },
      ],
      steps: [
        {
          text: { tr: "Kâğıt filtreyi kapağa koy, kapağı hazneye tak ve hazneyi fincanın üstüne yerleştir.", en: "Put a paper filter in the cap, fit the cap on the chamber and stand the chamber on your cup." },
          animation: { type: "press", vessel: "aeropress" },
        },
        {
          text: { tr: "16–18 g orta öğütülmüş kahveyi hazneye koy.", en: "Add 16–18 g of medium ground coffee to the chamber." },
          animation: { type: "pour", vessel: "aeropress", params: { liquid: "grounds", amount: 18 } },
          tip: { tr: "Terazin yoksa: AeroPress'in kendi ölçeğinden 1 tepeleme ölçek.", en: "No scale? Use 1 heaped AeroPress scoop." },
        },
        {
          text: { tr: "85°C suyu haznedeki 4 çizgisine kadar dök.", en: "Pour water at 85°C up to the 4 mark on the chamber." },
          animation: { type: "pour", vessel: "aeropress", params: { liquid: "water", base: ["grounds"] } },
          tip: { tr: "Termometren yoksa kaynayan suyu biraz dinlendir; AeroPress diğer demlemelerden daha serin su ister. Koyu kavrum kahvede 80°C dene.", en: "No thermometer? Let boiling water rest a little; AeroPress wants cooler water than other brewers. For dark roasts, try 80°C." },
        },
        {
          text: { tr: "Yaklaşık 3 saniye hafifçe karıştır.", en: "Stir gently for about 3 seconds." },
          animation: { type: "stir", vessel: "aeropress", params: { base: ["brewedCoffee"] } },
        },
        {
          text: { tr: "60 saniye bekle.", en: "Wait 60 seconds." },
          animation: { type: "timer", vessel: "aeropress", params: { base: ["brewedCoffee"] } },
          timerSec: 60,
          tip: { tr: "Kahven orta-ince öğütülmüşse 30 saniye yeter.", en: "If your grind is medium-fine, 30 seconds is enough." },
        },
        {
          text: { tr: "Pistonu tak ve tıslama sesi gelene kadar yavaş ve sabit bastır.", en: "Insert the plunger and press slowly and steadily until you hear a hiss." },
          animation: { type: "press", vessel: "aeropress", params: { base: ["brewedCoffee"] } },
        },
      ],
    },
  ],
};
