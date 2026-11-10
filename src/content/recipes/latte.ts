import type { Recipe } from "../types";

export const latte: Recipe = {
  id: "latte",
  name: "Latte",
  description: "Yumuşak, sütlü ve kadifemsi köpüklü bir klasik.",
  photo: require("../../../assets/photos/latte.png"),
  tags: ["sutlu"],
  profile: { strength: 1, sweetness: 1, milkiness: 3 },
  difficulty: 2,
  servingMl: 250,
  methods: [
    {
      id: "makine",
      label: "Espresso makinesiyle",
      equipment: ["espresso-makinesi", "sut-kopurtucu", "fincan"],
      ingredients: [
        { itemId: "kahve-cekirdegi", amount: "18 g" },
        { itemId: "sut", amount: "200 ml" },
        { itemId: "seker", amount: "isteğe göre", optional: true },
      ],
      steps: [
        {
          text: "Fincana çift shot (yaklaşık 36 g) espresso al.",
          animation: { type: "extract", vessel: "machine" },
          timerSec: 30,
        },
        {
          text: "Sütü 60–65°C'ye kadar ısıtıp ince bir köpük oluştur.",
          animation: { type: "froth", vessel: "pitcher" },
          tip: "Termometren yoksa sürahi elle tutulamayacak kadar ısınınca dur.",
        },
        {
          text: "Sütü espressonun ortasından yavaşça dök, köpüğü en sona bırak.",
          animation: { type: "pour", vessel: "cup" },
        },
      ],
    },
    {
      id: "moka",
      label: "Moka pot ile",
      equipment: ["moka-pot", "sut-kopurtucu", "fincan"],
      ingredients: [
        { itemId: "filtre-kahve", amount: "15 g" },
        { itemId: "su", amount: "150 ml" },
        { itemId: "sut", amount: "200 ml" },
        { itemId: "seker", amount: "isteğe göre", optional: true },
      ],
      steps: [
        {
          text: "Alt hazneye valf hizasına kadar sıcak su koy.",
          animation: { type: "pour", vessel: "moka" },
        },
        {
          text: "Kahveyi hazneye bastırmadan, düz bir şekilde doldur.",
          animation: { type: "pour", vessel: "moka" },
        },
        {
          text: "Orta ateşte, fokurdama sesi gelene kadar demle.",
          animation: { type: "steam", vessel: "moka" },
          timerSec: 300,
        },
        {
          text: "Sütü ısıtıp köpürt.",
          animation: { type: "froth", vessel: "pitcher" },
        },
        {
          text: "Önce kahveyi fincana, ardından sütü üzerine dök.",
          animation: { type: "pour", vessel: "cup" },
        },
      ],
    },
  ],
};
