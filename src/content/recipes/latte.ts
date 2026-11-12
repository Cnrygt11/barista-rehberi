import type { Recipe } from "../types";

export const latte: Recipe = {
  id: "latte",
  name: { tr: "Latte", en: "Latte" },
  description: { tr: "Yumuşak, sütlü ve kadifemsi köpüklü bir klasik.", en: "A soft, milky classic with velvety foam." },
  photo: require("../../../assets/photos/latte.webp"),
  tags: ["sutlu"],
  profile: { strength: 1, sweetness: 1, milkiness: 3 },
  difficulty: 2,
  servingMl: 250,
  methods: [
    {
      id: "makine",
      label: { tr: "Espresso makinesiyle", en: "With an espresso machine" },
      equipment: [{ itemId: "espresso-makinesi" }, { itemId: "sut-kopurtucu" }, { itemId: "fincan" }],
      ingredients: [
        { itemId: "filtre-kahve", amount: { tr: "18 g", en: "18 g" } },
        { itemId: "sut", amount: { tr: "200 ml", en: "200 ml" } },
        { itemId: "seker", amount: { tr: "isteğe göre", en: "to taste" }, optional: true },
      ],
      steps: [
        {
          text: { tr: "Fincana çift shot (yaklaşık 36 g) espresso al.", en: "Pull a double shot (about 36 g) of espresso into the cup." },
          animation: { type: "extract", vessel: "machine", params: { amount: 36 } },
          timerSec: 30,
          tip: { tr: "Kahve espresso için ince öğütülmüş olmalı; filtre kahve öğütümü fazla iridir.", en: "The coffee should be ground fine for espresso; a filter grind is too coarse." },
        },
        {
          text: { tr: "Sütü 60–65°C'ye kadar ısıtıp ince bir köpük oluştur.", en: "Heat the milk to 60–65°C and create a fine foam." },
          animation: { type: "froth", vessel: "pitcher", params: { amount: 200 } },
          tip: { tr: "Termometren yoksa sürahi elle tutulamayacak kadar ısınınca dur.", en: "If you have no thermometer, stop when the pitcher gets too hot to hold." },
        },
        {
          text: { tr: "Sütü espressonun ortasından yavaşça dök, köpüğü en sona bırak.", en: "Slowly pour the milk into the center of the espresso, leaving the foam for last." },
          animation: { type: "pour", vessel: "cup", params: { liquid: "milk", amount: 200, base: ["espresso"] } },
        },
      ],
    },
    {
      id: "moka",
      label: { tr: "Moka pot ile", en: "With a moka pot" },
      equipment: [{ itemId: "moka-pot" }, { itemId: "sut-kopurtucu" }, { itemId: "fincan" }],
      ingredients: [
        { itemId: "filtre-kahve", amount: { tr: "15 g", en: "15 g" } },
        { itemId: "su", amount: { tr: "150 ml", en: "150 ml" } },
        { itemId: "sut", amount: { tr: "200 ml", en: "200 ml" } },
        { itemId: "seker", amount: { tr: "isteğe göre", en: "to taste" }, optional: true },
      ],
      steps: [
        {
          text: { tr: "Alt hazneye valf hizasına kadar oda sıcaklığında su koy.", en: "Fill the bottom chamber with room-temperature water up to the valve." },
          animation: { type: "pour", vessel: "moka", params: { liquid: "water", amount: 150 } },
          tip: { tr: "Sıcak suyla başlarsan kahve daha az acı olur; alt hazneyi bezle tut.", en: "Starting with hot water makes the coffee less bitter; hold the bottom chamber with a cloth." },
        },
        {
          text: { tr: "Kahveyi hazneye bastırmadan, düz bir şekilde doldur.", en: "Fill the basket with coffee, level and untamped." },
          animation: { type: "pour", vessel: "moka", params: { liquid: "grounds", base: ["water"] } },
          tip: { tr: "Kahve espressodan biraz iri öğütülmüş olmalı.", en: "Use a grind slightly coarser than espresso." },
        },
        {
          text: { tr: "Orta ateşte, fokurdama sesi gelene kadar demle.", en: "Brew over medium heat until you hear it gurgle." },
          animation: { type: "steam", vessel: "moka", params: { base: ["brewedCoffee"] } },
          timerSec: 300,
        },
        {
          text: { tr: "Sütü ısıtıp köpürt.", en: "Heat and froth the milk." },
          animation: { type: "froth", vessel: "pitcher", params: { amount: 200 } },
        },
        {
          text: { tr: "Önce kahveyi fincana, ardından sütü üzerine dök.", en: "Pour the coffee into the cup first, then the milk on top." },
          animation: { type: "pour", vessel: "cup", params: { liquid: "milk", amount: 200, base: ["brewedCoffee"] } },
        },
      ],
    },
  ],
};
