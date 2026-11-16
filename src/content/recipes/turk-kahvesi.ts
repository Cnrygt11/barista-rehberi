import type { Recipe } from "../types";

export const turkKahvesi: Recipe = {
  id: "turk-kahvesi",
  name: { tr: "Türk Kahvesi", en: "Turkish Coffee" },
  description: { tr: "Cezvede yavaşça pişen, bol köpüklü ve telvesiyle içilen kahve.", en: "Coffee slowly brewed in a cezve, with a thick foam and the grounds left in the cup." },
  photo: require("../../../assets/photos/turk-kahvesi.webp"),
  category: "kahve",
  tags: ["sert"],
  profile: { strength: 3, sweetness: 0, milkiness: 0 },
  servingMl: 70,
  methods: [
    {
      id: "cezve",
      label: { tr: "Cezvede", en: "In a cezve" },
      equipment: [{ itemId: "cezve" }, { itemId: "fincan" }],
      ingredients: [
        { itemId: "turk-kahvesi", amount: { tr: "7 g (1 tepeleme tatlı kaşığı)", en: "7 g (1 heaped dessert spoon)" } },
        { itemId: "su", amount: { tr: "65–70 ml (1 fincan)", en: "65–70 ml (1 cup)" } },
        { itemId: "seker", amount: { tr: "isteğe göre", en: "to taste" }, optional: true },
      ],
      steps: [
        {
          text: { tr: "Cezveye 1 Türk kahvesi fincanı (yaklaşık 65–70 ml) soğuk su koy.", en: "Pour 1 Turkish coffee cup of cold water (about 65–70 ml) into the cezve." },
          animation: { type: "pour", vessel: "cezve", params: { liquid: "water", amount: 70, cold: true } },
          tip: { tr: "Suyu içeceğin fincanla ölç. Her kişi için 1 fincan su ve 1 tepeleme tatlı kaşığı kahve koy.", en: "Measure the water with the cup you'll drink from. For each person, use 1 cup of water and 1 heaped dessert spoon of coffee." },
        },
        {
          text: { tr: "1 tepeleme tatlı kaşığı (yaklaşık 7 g) çok ince öğütülmüş Türk kahvesi ve isteğe göre şeker ekle.", en: "Add 1 heaped dessert spoon (about 7 g) of very finely ground Turkish coffee and sugar if you like." },
          animation: { type: "pour", vessel: "cezve", params: { liquid: "grounds", base: ["water"] } },
          tip: { tr: "Şeker: sade 0, az 1/2, orta 1, şekerli 2 çay kaşığı.", en: "Sugar: plain 0, light 1/2, medium 1, sweet 2 teaspoons." },
        },
        {
          text: { tr: "Ocağa koymadan önce iyice karıştır.", en: "Stir well before putting it on the heat." },
          animation: { type: "stir", vessel: "cezve", params: { base: ["brewedCoffee"] } },
        },
        {
          text: { tr: "Kısık ateşte, karıştırmadan pişir.", en: "Cook over low heat without stirring." },
          animation: { type: "steam", vessel: "cezve", params: { base: ["brewedCoffee"] } },
          tip: { tr: "Ocakta karıştırırsan köpük oluşmaz.", en: "Stirring on the heat stops the foam from forming." },
        },
        {
          text: { tr: "Köpük kabarınca, kaynatmadan ocaktan al.", en: "When the foam rises, take it off the heat before it boils." },
          animation: { type: "steam", vessel: "cezve", params: { base: ["brewedCoffee", "foam"] } },
          tip: { tr: "Kaynarsa köpük söner.", en: "If it boils, the foam collapses." },
        },
        {
          text: { tr: "Köpüğü kaşıkla fincana al.", en: "Spoon the foam into the cup." },
          animation: { type: "pour", vessel: "demitasse", params: { liquid: "foam" } },
          tip: { tr: "Birden çok fincan yapıyorsan köpüğü fincanlara eşit paylaştır.", en: "Making several cups? Share the foam evenly between them." },
        },
        {
          text: { tr: "Kahveyi köpüğü bozmadan, fincanın kenarından yavaşça dök.", en: "Pour the coffee slowly down the side of the cup without breaking the foam." },
          animation: { type: "pour", vessel: "demitasse", params: { liquid: "brewedCoffee", amount: 70, base: ["foam"], under: true } },
          tip: { tr: "Telve dibe çöksün diye içmeden önce biraz beklet.", en: "Let it rest briefly before drinking so the grounds settle." },
        },
      ],
    },
  ],
};
