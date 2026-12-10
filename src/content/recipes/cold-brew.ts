import type { Recipe } from "../types";
import { TABLESPOON_TIP } from "./steps";

export const coldBrew: Recipe = {
  id: "cold-brew",
  name: { tr: "Cold Brew", en: "Cold Brew" },
  description: { tr: "İri öğütülmüş kahvenin soğuk suda saatlerce demlenmesiyle yapılan yumuşak bir soğuk kahve.", en: "A smooth iced coffee made by steeping coarse grounds in cold water for hours." },
  photo: require("../../../assets/photos/cold-brew.webp"),
  category: "kahve",
  tags: ["soguk"],
  profile: { strength: 2, sweetness: 0, milkiness: 0 },
  servingMl: 250,
  methods: [
    {
      id: "soguk-demleme",
      label: { tr: "Soğuk demleme", en: "Cold brew" },
      equipment: [
        { itemId: "french-press", optional: true },
        { itemId: "terazi", optional: true },
        { itemId: "bardak" },
      ],
      ingredients: [
        { itemId: "filtre-kahve", amount: { tr: "60 g (iri öğütülmüş)", en: "60 g (coarsely ground)" } },
        { itemId: "su", amount: { tr: "500 ml (soğuk)", en: "500 ml (cold)" } },
        { itemId: "buz", amount: { tr: "servis için", en: "to serve" } },
      ],
      steps: [
        {
          text: { tr: "60 g iri öğütülmüş kahve tart.", en: "Weigh out 60 g of coarsely ground coffee." },
          animation: { type: "pour", vessel: "frenchPress", params: { liquid: "grounds", amount: 60 } },
          tip: { tr: `Kahve deniz tuzu iriliğinde olmalı. ${TABLESPOON_TIP.tr}`, en: `The grind should be as coarse as sea salt. ${TABLESPOON_TIP.en}` },
        },
        {
          text: { tr: "Kahveyi French press'e koy ve 500 ml soğuk su ekle.", en: "Put the coffee in the French press and add 500 ml of cold water." },
          animation: { type: "pour", vessel: "frenchPress", params: { liquid: "water", amount: 500, base: ["grounds"], cold: true } },
          tip: { tr: "Pres ya da kavanoz 500 ml'den büyük olmalı. French press'in yoksa kapaklı bir kavanoz kullan.", en: "The press or jar must hold more than 500 ml. No French press? Use a lidded jar." },
        },
        {
          text: { tr: "Karıştır ve kapağı kapat; pistonu bastırma.", en: "Stir and put the lid on; don't press the plunger." },
          animation: { type: "stir", vessel: "frenchPress", params: { base: ["brewedCoffee"] } },
        },
        {
          text: { tr: "Buzdolabında 12–16 saat demlenmeye bırak.", en: "Leave it to steep in the fridge for 12–16 hours." },
          animation: { type: "timer", vessel: "frenchPress", params: { base: ["brewedCoffee"], still: true } },
          tip: { tr: "Bu adımda sayaç yok; akşam hazırlayıp sabah süzebilirsin.", en: "There's no timer for this step; set it up in the evening and strain it in the morning." },
        },
        {
          text: { tr: "Pistonu yavaşça bastırarak kahveyi süz.", en: "Slowly press the plunger down to strain the coffee." },
          animation: { type: "press", vessel: "frenchPress", params: { base: ["brewedCoffee"] } },
          tip: { tr: "Kavanozda demlediysen ince bir süzgeçten ya da kâğıt filtreden süz.", en: "If you brewed in a jar, strain it through a fine sieve or a paper filter." },
        },
        {
          text: { tr: "Bardağı buzla doldur ve kahveyi üstüne dök.", en: "Fill a glass with ice and pour the coffee over it." },
          animation: { type: "pour", vessel: "glass", params: { liquid: "brewedCoffee", base: ["ice"] } },
          tip: { tr: "Bu oran (yaklaşık 1:8) doğrudan içmek içindir; sulandırman gerekmez.", en: "This ratio (about 1:8) is ready to drink; there's no need to dilute it." },
        },
      ],
    },
  ],
};
