import type { Recipe, Step } from "../types";
import { doubleShot, mokaBrew } from "./steps";

const SCOOP_STEP: Step = {
  text: { tr: "Fincana 1–2 top (yaklaşık 60–100 g) vanilyalı dondurma koy.", en: "Put 1–2 scoops (about 60–100 g) of vanilla ice cream in the cup." },
  // Dondurma: soğuk (buhar yok), sayaçsız (ml değil, top).
  animation: { type: "pour", vessel: "cup", params: { liquid: "foam", cold: true } },
  tip: { tr: "Gelato daha yoğun olduğu için sıcak kahveye daha iyi dayanır.", en: "Gelato is denser, so it holds up better under hot coffee." },
};

const SERVE_TIP = {
  tr: "Hemen servis et; dondurma hızla erir.",
  en: "Serve right away; the ice cream melts quickly.",
};

export const affogato: Recipe = {
  id: "affogato",
  name: { tr: "Affogato", en: "Affogato" },
  description: { tr: "Vanilyalı dondurmanın üstüne dökülen sıcak espresso: hem tatlı hem kahve.", en: "Hot espresso poured over vanilla ice cream: dessert and coffee in one." },
  photo: require("../../../assets/photos/affogato.webp"),
  category: "kahve",
  tags: ["tatli"],
  profile: { strength: 2, sweetness: 3, milkiness: 1 },
  servingMl: 120,
  methods: [
    {
      id: "makine",
      label: { tr: "Espresso makinesiyle", en: "With an espresso machine" },
      equipment: [
        { itemId: "espresso-makinesi" },
        { itemId: "terazi", optional: true },
        { itemId: "fincan" },
      ],
      ingredients: [
        { itemId: "filtre-kahve", amount: { tr: "18 g", en: "18 g" } },
        { itemId: "dondurma", amount: { tr: "60–100 g (1–2 top)", en: "60–100 g (1–2 scoops)" } },
      ],
      steps: [
        ...doubleShot({ tr: "Küçük bir fincana", en: "into a small cup" }),
        SCOOP_STEP,
        {
          text: { tr: "Sıcak espressoyu dondurmanın üstüne dök.", en: "Pour the hot espresso over the ice cream." },
          animation: { type: "pour", vessel: "cup", params: { liquid: "espresso", amount: 36, base: ["foam"] } },
          tip: SERVE_TIP,
        },
      ],
    },
    {
      id: "moka",
      label: { tr: "Moka pot ile", en: "With a moka pot" },
      equipment: [
        { itemId: "moka-pot" },
        { itemId: "terazi", optional: true },
        { itemId: "fincan" },
      ],
      ingredients: [
        { itemId: "filtre-kahve", amount: { tr: "15 g", en: "15 g" } },
        { itemId: "su", amount: { tr: "yaklaşık 150 ml", en: "about 150 ml" } },
        { itemId: "dondurma", amount: { tr: "60–100 g (1–2 top)", en: "60–100 g (1–2 scoops)" } },
      ],
      steps: [
        ...mokaBrew(),
        SCOOP_STEP,
        {
          text: { tr: "Yaklaşık 60 ml sıcak moka kahvesini dondurmanın üstüne dök.", en: "Pour about 60 ml of hot moka coffee over the ice cream." },
          animation: { type: "pour", vessel: "cup", params: { liquid: "brewedCoffee", amount: 60, base: ["foam"] } },
          tip: SERVE_TIP,
        },
      ],
    },
  ],
};
