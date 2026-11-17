import type { Recipe } from "../types";

export const frappe: Recipe = {
  id: "frappe",
  name: { tr: "Frappé", en: "Frappé" },
  description: { tr: "Hazır kahvenin çırpılıp köpürtülmesiyle yapılan buzlu Yunan kahvesi.", en: "The Greek iced coffee: instant coffee whipped into a foam and served over ice." },
  photo: require("../../../assets/photos/frappe.webp"),
  category: "kahve",
  tags: ["soguk"],
  profile: { strength: 2, sweetness: 1, milkiness: 0 },
  servingMl: 250,
  methods: [
    {
      id: "mikser",
      label: { tr: "Çırparak", en: "Whipped" },
      equipment: [{ itemId: "mikser", optional: true }, { itemId: "bardak" }],
      ingredients: [
        { itemId: "hazir-kahve", amount: { tr: "2 çay kaşığı", en: "2 teaspoons" } },
        { itemId: "seker", amount: { tr: "0–4 çay kaşığı", en: "0–4 teaspoons" }, optional: true },
        { itemId: "su", amount: { tr: "1 yemek kaşığı + 150–200 ml (soğuk)", en: "1 tablespoon + 150–200 ml (cold)" } },
        { itemId: "sut", amount: { tr: "suyun yerine 150–200 ml", en: "150–200 ml instead of the water" }, optional: true },
        { itemId: "buz", amount: { tr: "bir bardak dolusu", en: "a glassful" } },
      ],
      steps: [
        {
          text: { tr: "Uzun bir bardağa 2 çay kaşığı hazır kahve, isteğe göre şeker ve 1 yemek kaşığı soğuk su koy.", en: "Put 2 teaspoons of instant coffee, sugar to taste and 1 tablespoon of cold water in a tall glass." },
          animation: { type: "pour", vessel: "glass", params: { liquid: "water", base: ["grounds"], cold: true } },
          tip: { tr: "Şeker: sade 0, orta 2, şekerli 4 çay kaşığı. Mikserin yoksa bunları bardak yerine kapaklı bir kavanoza koy.", en: "Sugar: plain 0, medium 2, sweet 4 teaspoons. No mixer? Put these in a lidded jar instead of the glass." },
        },
        {
          text: { tr: "Mikserle 20–30 saniye, koyu bir köpük olana kadar çırp.", en: "Whip with a hand mixer for 20–30 seconds, until you have a thick foam." },
          animation: { type: "whisk", vessel: "glass", params: { base: ["brewedCoffee"], foam: true } },
          timerSec: 30,
          tip: { tr: "Kavanozdaysa kapağını kapatıp 20–30 saniye kuvvetlice çalkala, sonra köpüğü bardağa al.", en: "Using a jar? Close the lid, shake hard for 20–30 seconds, then tip the foam into the glass." },
        },
        {
          text: { tr: "Bardağı buzla doldur.", en: "Fill the glass with ice." },
          animation: { type: "ice", vessel: "glass", params: { base: ["foam"] } },
        },
        {
          text: { tr: "150–200 ml soğuk su ya da süt ekle.", en: "Add 150–200 ml of cold water or milk." },
          // Su köpüğün altına iner, köpük yukarı çıkar (ipucu).
          animation: { type: "pour", vessel: "glass", params: { liquid: "water", amount: 200, base: ["ice", "foam"], under: true } },
          tip: { tr: "Köpük yukarı çıkar; pipetle iç.", en: "The foam rises to the top; drink it through a straw." },
        },
      ],
    },
  ],
};
