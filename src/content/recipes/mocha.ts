import type { Recipe, Step } from "../types";
import { doubleShot, JAR_FROTH_TIP, mokaBrew, mokaPour, THERMOMETER_TIP } from "./steps";

const INTO_CUP = { tr: "Sosun üstüne, fincana", en: "into the cup, over the sauce" };

const SAUCE_STEP: Step = {
  text: { tr: "Fincana 2 yemek kaşığı (yaklaşık 30 ml) çikolata sosu koy.", en: "Put 2 tablespoons (about 30 ml) of chocolate sauce in the cup." },
  animation: { type: "pour", vessel: "cup", params: { liquid: "chocolate", amount: 30 } },
  tip: { tr: "Sos yerine 20 g bitter çikolata da olur; daha zor erir, ince doğrayıp sıcak kahvede iyice karıştır.", en: "You can use 20 g of dark chocolate instead; it melts less easily, so chop it finely and stir it well into the hot coffee." },
};

const STIR_STEP: Step = {
  text: { tr: "Çikolata tamamen eriyene kadar karıştır.", en: "Stir until the chocolate has fully melted." },
  animation: { type: "stir", vessel: "cup", params: { base: ["chocolate", "espresso"] } },
};

export const mocha: Recipe = {
  id: "mocha",
  name: { tr: "Mocha", en: "Mocha" },
  description: { tr: "Espresso, çikolata ve sıcak sütün buluştuğu tatlı bir kahve.", en: "A sweet coffee bringing together espresso, chocolate and steamed milk." },
  photo: require("../../../assets/photos/mocha.webp"),
  category: "kahve",
  tags: ["tatli", "sutlu"],
  profile: { strength: 1, sweetness: 2, milkiness: 3 },
  servingMl: 270,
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
        { itemId: "cikolata-sosu", amount: { tr: "30 ml (2 yemek kaşığı)", en: "30 ml (2 tablespoons)" } },
        { itemId: "sut", amount: { tr: "180–200 ml", en: "180–200 ml" } },
      ],
      steps: [
        SAUCE_STEP,
        ...doubleShot(INTO_CUP),
        STIR_STEP,
        {
          text: { tr: "180–200 ml sütü 60–65°C'ye ısıtıp köpürt.", en: "Heat 180–200 ml of milk to 60–65°C and froth it." },
          animation: { type: "froth", vessel: "pitcher", params: { amount: 200 } },
          tip: THERMOMETER_TIP,
        },
        {
          text: { tr: "Sütü çikolatalı espressonun üstüne yavaşça dök.", en: "Slowly pour the milk over the chocolate espresso." },
          animation: { type: "pour", vessel: "cup", params: { liquid: "milk", amount: 200, base: ["chocolate", "espresso"] } },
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
        { itemId: "cikolata-sosu", amount: { tr: "30 ml (2 yemek kaşığı)", en: "30 ml (2 tablespoons)" } },
        { itemId: "sut", amount: { tr: "180–200 ml", en: "180–200 ml" } },
      ],
      steps: [
        ...mokaBrew(),
        SAUCE_STEP,
        mokaPour(INTO_CUP, "cup", ["chocolate"]),
        { ...STIR_STEP, animation: { type: "stir", vessel: "cup", params: { base: ["chocolate", "brewedCoffee"] } } },
        {
          text: { tr: "180–200 ml sütü 60–65°C'ye ısıtıp köpürt.", en: "Heat 180–200 ml of milk to 60–65°C and froth it." },
          animation: { type: "froth", vessel: "pitcher", params: { amount: 200 } },
          tip: JAR_FROTH_TIP,
        },
        {
          text: { tr: "Sütü çikolatalı kahvenin üstüne yavaşça dök.", en: "Slowly pour the milk over the chocolate coffee." },
          animation: { type: "pour", vessel: "cup", params: { liquid: "milk", amount: 200, base: ["chocolate", "brewedCoffee"] } },
        },
      ],
    },
  ],
};
