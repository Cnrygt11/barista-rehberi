import type { Recipe } from "../types";

export const espresso: Recipe = {
  id: "espresso",
  name: "Espresso",
  description: "Yoğun, kalın kremalı ve küçük hacimli bir kahve.",
  photo: require("../../../assets/photos/espresso.png"),
  tags: ["sert"],
  profile: { strength: 3, sweetness: 0, milkiness: 0 },
  difficulty: 2,
  servingMl: 36,
  methods: [
    {
      id: "makine",
      label: "Espresso makinesiyle",
      equipment: ["espresso-makinesi", "kahve-degirmeni", "terazi", "fincan"],
      ingredients: [{ itemId: "kahve-cekirdegi", amount: "18 g" }],
      steps: [
        {
          text: "18 g kahve çekirdeğini ince öğüt.",
          animation: { type: "grind", vessel: "grinder" },
        },
        {
          text: "Öğütülmüş kahveyi portafiltreye koy, yüzeyi düzleştirip sıkıca bastır (tamp).",
          animation: { type: "press", vessel: "machine" },
        },
        {
          text: "25–30 saniye içinde yaklaşık 36 g espresso al.",
          animation: { type: "extract", vessel: "machine" },
          timerSec: 30,
          tip: "Çok hızlı akıyorsa daha ince, çok yavaş akıyorsa daha kalın öğüt dene.",
        },
      ],
    },
  ],
};
