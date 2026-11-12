import type { Recipe } from "../types";

export const americano: Recipe = {
  id: "americano",
  name: { tr: "Americano", en: "Americano" },
  description: { tr: "Sıcak suyla uzatılmış espresso: sade, hafif ve uzun içimli.", en: "Espresso lengthened with hot water: simple, lighter and long." },
  photo: require("../../../assets/photos/_yer-tutucu.webp"),
  tags: ["sert"],
  profile: { strength: 2, sweetness: 0, milkiness: 0 },
  difficulty: 2,
  servingMl: 180,
  methods: [
    {
      id: "makine",
      label: { tr: "Espresso makinesiyle", en: "With an espresso machine" },
      equipment: [
        { itemId: "espresso-makinesi" },
        { itemId: "su-isiticisi", optional: true },
        { itemId: "terazi", optional: true },
        { itemId: "fincan" },
      ],
      ingredients: [
        { itemId: "filtre-kahve", amount: { tr: "18 g", en: "18 g" } },
        { itemId: "su", amount: { tr: "120–150 ml", en: "120–150 ml" } },
      ],
      steps: [
        {
          text: { tr: "18 g ince öğütülmüş kahve tart.", en: "Weigh out 18 g of finely ground coffee." },
          animation: { type: "grind", vessel: "grinder", params: { amount: 18 } },
          tip: { tr: "Terazin yoksa: 1 düz yemek kaşığı yaklaşık 5 g.", en: "No scale? 1 level tablespoon is about 5 g." },
        },
        {
          text: { tr: "Kahveyi çift shot sepetine koy, yüzeyi düzleştirip sıkıca bastır (tamp).", en: "Put the coffee in the double-shot basket, level the surface and tamp it down firmly." },
          animation: { type: "press", vessel: "machine", params: { base: ["grounds"] } },
        },
        {
          text: { tr: "Fincana 120–150 ml sıcak su koy.", en: "Pour 120–150 ml of hot water into the cup." },
          animation: { type: "pour", vessel: "cup", params: { liquid: "water", amount: 150 } },
          tip: { tr: "Su ısıtıcın yoksa makinenin sıcak su çıkışını kullan.", en: "No kettle? Use the machine's hot water outlet." },
        },
        {
          text: { tr: "Suyun üstüne 25–30 saniyede yaklaşık 36 g espresso al.", en: "Pull about 36 g of espresso over the water in 25–30 seconds." },
          animation: { type: "extract", vessel: "machine", params: { amount: 36 } },
          timerSec: 30,
          tip: { tr: "Su önce konunca espressonun kreması korunur. Tersi de yaygındır.", en: "Water first keeps the espresso's crema intact. The reverse order is also common." },
        },
      ],
    },
    {
      id: "moka",
      label: { tr: "Moka pot ile", en: "With a moka pot" },
      equipment: [
        { itemId: "moka-pot" },
        { itemId: "su-isiticisi", optional: true },
        { itemId: "terazi", optional: true },
        { itemId: "fincan" },
      ],
      ingredients: [
        { itemId: "filtre-kahve", amount: { tr: "15 g", en: "15 g" } },
        { itemId: "su", amount: { tr: "yaklaşık 150 ml + 120 ml", en: "about 150 ml + 120 ml" } },
      ],
      steps: [
        {
          text: { tr: "Alt hazneye valf hizasına kadar (yaklaşık 150 ml) oda sıcaklığında su koy.", en: "Fill the bottom chamber with room-temperature water up to the valve (about 150 ml)." },
          animation: { type: "pour", vessel: "moka", params: { liquid: "water", amount: 150 } },
          tip: { tr: "Sıcak suyla başlarsan kahve daha az acı olur; alt hazneyi bezle tut.", en: "Starting with hot water makes the coffee less bitter; hold the bottom chamber with a cloth." },
        },
        {
          text: { tr: "15 g kahveyi hazneye bastırmadan, düz bir şekilde doldur.", en: "Fill the basket with 15 g of coffee, level and untamped." },
          animation: { type: "pour", vessel: "moka", params: { liquid: "grounds", base: ["water"] } },
          tip: { tr: "Kahve espressodan biraz iri öğütülmüş olmalı. Terazin yoksa: 1 düz yemek kaşığı yaklaşık 5 g.", en: "Use a grind slightly coarser than espresso. No scale? 1 level tablespoon is about 5 g." },
        },
        {
          text: { tr: "Üst parçayı alt hazneye sıkıca vidala.", en: "Screw the top part firmly onto the bottom chamber." },
          animation: { type: "press", vessel: "moka", params: { base: ["water"] } },
        },
        {
          text: { tr: "Kısık-orta ateşte, fokurdama sesi gelene kadar demle.", en: "Brew over low to medium heat until you hear it gurgle." },
          animation: { type: "steam", vessel: "moka", params: { base: ["brewedCoffee"] } },
          tip: { tr: "Fokurdama başlayınca hemen ocaktan al; uzarsa kahve yanık tat alır.", en: "Take it off the heat as soon as it gurgles; any longer and the coffee tastes burnt." },
        },
        {
          text: { tr: "Fincana 120 ml sıcak su koy.", en: "Pour 120 ml of hot water into the cup." },
          animation: { type: "pour", vessel: "cup", params: { liquid: "water", amount: 120 } },
          tip: { tr: "Su ısıtıcın yoksa suyu ocakta ısıt.", en: "No kettle? Heat the water on the stove." },
        },
        {
          text: { tr: "Suyun üstüne yaklaşık 60 ml moka kahvesi dök.", en: "Pour about 60 ml of moka coffee over the water." },
          animation: { type: "pour", vessel: "cup", params: { liquid: "brewedCoffee", amount: 60, base: ["water"] } },
          tip: { tr: "3 fincanlık moka pot 2 fincan Americano'ya yeter.", en: "A 3-cup moka pot makes enough for 2 cups of Americano." },
        },
      ],
    },
  ],
};
