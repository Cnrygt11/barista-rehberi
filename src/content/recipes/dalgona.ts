import type { Recipe } from "../types";

export const dalgona: Recipe = {
  id: "dalgona",
  name: { tr: "Dalgona", en: "Dalgona" },
  description: { tr: "Hazır kahve, şeker ve sıcak suyun çırpılmasıyla oluşan koyu köpük, soğuk sütün üstünde.", en: "A thick whipped foam of instant coffee, sugar and hot water, spooned over cold milk." },
  photo: require("../../../assets/photos/dalgona.webp"),
  tags: ["tatli", "soguk", "sutlu"],
  profile: { strength: 2, sweetness: 3, milkiness: 3 },
  difficulty: 1,
  servingMl: 300,
  methods: [
    {
      id: "mikser",
      label: { tr: "Mikserle", en: "With a hand mixer" },
      equipment: [
        { itemId: "mikser", optional: true },
        { itemId: "su-isiticisi", optional: true },
        { itemId: "bardak" },
      ],
      ingredients: [
        { itemId: "hazir-kahve", amount: { tr: "2 yemek kaşığı", en: "2 tablespoons" } },
        { itemId: "seker", amount: { tr: "2 yemek kaşığı", en: "2 tablespoons" } },
        { itemId: "su", amount: { tr: "2 yemek kaşığı (kaynar)", en: "2 tablespoons (boiling)" } },
        { itemId: "sut", amount: { tr: "yaklaşık 200 ml (soğuk)", en: "about 200 ml (cold)" } },
        { itemId: "buz", amount: { tr: "birkaç küp", en: "a few cubes" } },
      ],
      steps: [
        {
          text: { tr: "Bir kâseye 2 yemek kaşığı hazır kahve, 2 yemek kaşığı şeker ve 2 yemek kaşığı kaynar su koy.", en: "Put 2 tablespoons of instant coffee, 2 tablespoons of sugar and 2 tablespoons of boiling water in a bowl." },
          animation: { type: "pour", vessel: "cup", params: { liquid: "water", base: ["grounds"] } },
          tip: { tr: "Öğütülmüş kahveyle köpük olmaz; hazır kahve şart. Su ısıtıcın yoksa suyu ocakta kaynat.", en: "Ground coffee won't foam; you need instant coffee. No kettle? Boil the water on the stove." },
        },
        {
          text: { tr: "Mikserle 2–3 dakika, koyu ve parlak bir köpük olana kadar çırp.", en: "Whip with a hand mixer for 2–3 minutes until thick and glossy." },
          animation: { type: "stir", vessel: "cup", params: { base: ["brewedCoffee", "foam"] } },
          timerSec: 180,
          tip: { tr: "Mikserin yoksa çırpma teliyle de olur; çok daha uzun sürer.", en: "No mixer? A whisk works too; it just takes much longer." },
        },
        {
          text: { tr: "Bardağa birkaç küp buz koy.", en: "Put a few ice cubes in the glass." },
          animation: { type: "ice", vessel: "glass" },
        },
        {
          text: { tr: "Buzun üstüne yaklaşık 200 ml soğuk süt dök.", en: "Pour about 200 ml of cold milk over the ice." },
          animation: { type: "pour", vessel: "glass", params: { liquid: "milk", amount: 200, base: ["ice"] } },
        },
        {
          text: { tr: "Kahve köpüğünü kaşıkla sütün üstüne koy.", en: "Spoon the coffee foam on top of the milk." },
          animation: { type: "pour", vessel: "glass", params: { liquid: "foam", base: ["ice", "milk"] } },
          tip: { tr: "İçmeden önce karıştır.", en: "Stir before drinking." },
        },
      ],
    },
  ],
};
