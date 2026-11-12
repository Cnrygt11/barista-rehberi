import type { Recipe } from "../types";
import { doubleShot, JAR_FROTH_TIP, mokaBrew, mokaPour, THERMOMETER_TIP } from "./steps";

const INTO_CUP = { tr: "Fincana", en: "into the cup" };

export const flatWhite: Recipe = {
  id: "flat-white",
  name: { tr: "Flat White", en: "Flat White" },
  description: { tr: "Latte'den küçük ve kahvesi daha belirgin; çok ince, parlak bir süt köpüğüyle.", en: "Smaller than a latte, with more coffee flavor and a very thin, glossy microfoam." },
  photo: require("../../../assets/photos/flat-white.webp"),
  tags: ["sutlu"],
  profile: { strength: 2, sweetness: 1, milkiness: 2 },
  difficulty: 3,
  servingMl: 160,
  methods: [
    {
      id: "makine",
      label: { tr: "Espresso makinesiyle", en: "With an espresso machine" },
      equipment: [
        { itemId: "espresso-makinesi" },
        { itemId: "sut-kopurtucu" },
        { itemId: "terazi", optional: true },
        { itemId: "fincan" },
      ],
      ingredients: [
        { itemId: "filtre-kahve", amount: { tr: "18 g", en: "18 g" } },
        { itemId: "sut", amount: { tr: "100–120 ml", en: "100–120 ml" } },
      ],
      steps: [
        ...doubleShot(INTO_CUP),
        {
          text: { tr: "100–120 ml sütü 60–65°C'ye ısıt; yalnızca çok ince, parlak bir mikroköpük oluştur.", en: "Heat 100–120 ml of milk to 60–65°C, creating only a very thin, glossy microfoam." },
          animation: { type: "froth", vessel: "pitcher", params: { amount: 120 } },
          tip: THERMOMETER_TIP,
        },
        {
          text: { tr: "Sütü espressonun ortasından, fincanın kenarına kadar yavaşça dök.", en: "Slowly pour the milk into the center of the espresso, filling the cup to the rim." },
          animation: { type: "pour", vessel: "cup", params: { liquid: "milk", amount: 120, base: ["espresso"] } },
          tip: { tr: "Fincan 150–180 ml olmalı; latte fincanı fazla büyük gelir.", en: "Use a 150–180 ml cup; a latte cup is too big." },
        },
      ],
    },
    {
      id: "moka",
      label: { tr: "Moka pot ile", en: "With a moka pot" },
      equipment: [
        { itemId: "moka-pot" },
        { itemId: "sut-kopurtucu", optional: true },
        { itemId: "terazi", optional: true },
        { itemId: "fincan" },
      ],
      ingredients: [
        { itemId: "filtre-kahve", amount: { tr: "15 g", en: "15 g" } },
        { itemId: "su", amount: { tr: "yaklaşık 150 ml", en: "about 150 ml" } },
        { itemId: "sut", amount: { tr: "100–120 ml", en: "100–120 ml" } },
      ],
      steps: [
        ...mokaBrew(),
        {
          text: { tr: "100–120 ml sütü 60–65°C'ye ısıtıp az köpürt; köpük çok ince olmalı.", en: "Heat 100–120 ml of milk to 60–65°C and froth it lightly; the foam should be very thin." },
          animation: { type: "froth", vessel: "pitcher", params: { amount: 120 } },
          tip: JAR_FROTH_TIP,
        },
        mokaPour(INTO_CUP, "cup"),
        {
          text: { tr: "Sütü kahvenin ortasından, fincanın kenarına kadar yavaşça dök.", en: "Slowly pour the milk into the center of the coffee, filling the cup to the rim." },
          animation: { type: "pour", vessel: "cup", params: { liquid: "milk", amount: 120, base: ["brewedCoffee"] } },
          tip: { tr: "Fincan 150–180 ml olmalı; latte fincanı fazla büyük gelir.", en: "Use a 150–180 ml cup; a latte cup is too big." },
        },
      ],
    },
  ],
};
