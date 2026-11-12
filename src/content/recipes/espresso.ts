import type { Recipe } from "../types";

export const espresso: Recipe = {
  id: "espresso",
  name: { tr: "Espresso", en: "Espresso" },
  description: { tr: "Yoğun, kalın kremalı ve küçük hacimli bir kahve.", en: "A strong, small-volume coffee with a thick layer of crema." },
  photo: require("../../../assets/photos/espresso.png"),
  tags: ["sert"],
  profile: { strength: 3, sweetness: 0, milkiness: 0 },
  difficulty: 2,
  servingMl: 36,
  methods: [
    {
      id: "makine",
      label: { tr: "Espresso makinesiyle", en: "With an espresso machine" },
      equipment: [
        { itemId: "espresso-makinesi" },
        { itemId: "kahve-degirmeni" },
        { itemId: "terazi", optional: true },
        { itemId: "fincan" },
      ],
      ingredients: [{ itemId: "kahve-cekirdegi", amount: { tr: "18 g", en: "18 g" } }],
      steps: [
        {
          text: { tr: "18 g kahve çekirdeğini ince öğüt.", en: "Grind 18 g of coffee beans fine." },
          animation: { type: "grind", vessel: "grinder", params: { amount: 18 } },
          tip: { tr: "Terazin yoksa: 1 ölçü kaşığı yaklaşık 7 g.", en: "No scale? One coffee scoop is about 7 g." },
        },
        {
          text: { tr: "Öğütülmüş kahveyi portafiltreye koy, yüzeyi düzleştirip sıkıca bastır (tamp).", en: "Put the ground coffee in the portafilter, level the surface and tamp it down firmly." },
          animation: { type: "press", vessel: "machine", params: { base: ["grounds"] } },
        },
        {
          text: { tr: "25–30 saniye içinde yaklaşık 36 g espresso al.", en: "Pull about 36 g of espresso in 25–30 seconds." },
          animation: { type: "extract", vessel: "machine", params: { amount: 36 } },
          timerSec: 30,
          tip: { tr: "Çok hızlı akıyorsa daha ince, çok yavaş akıyorsa daha kalın öğüt dene.", en: "If it runs too fast, try a finer grind; if it runs too slow, try a coarser one." },
        },
      ],
    },
  ],
};
