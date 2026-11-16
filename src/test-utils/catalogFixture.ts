// Dondurulmuş test kataloğu (Aşama 6, Görev 1).
// Ekran ve alan testleri bu 3 tarife bağlıdır; jest.setup.ts `recipes` ve `path`
// modüllerini bununla taklit eder. Gerçek katalog yalnızca catalog.test.ts,
// availability-katalog.test.ts ve timelines-volume.test.ts'te denetlenir.
// Bu dosya gerçek tariflerden import etmez: Aşama 4 sonundaki tariflerin değer kopyasıdır.
import type { Path } from "../content/path";
import type { Recipe, Step } from "../content/types";

const espresso: Recipe = {
  id: "espresso",
  name: { tr: "Espresso", en: "Espresso" },
  description: { tr: "Yoğun, kalın kremalı ve küçük hacimli bir kahve.", en: "A strong, small-volume coffee with a thick layer of crema." },
  photo: 1,
  category: "kahve",
  tags: ["sert"],
  profile: { strength: 3, sweetness: 0, milkiness: 0 },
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

const frenchPress: Recipe = {
  id: "french-press",
  name: { tr: "French Press", en: "French Press" },
  description: { tr: "Gövdesi dolgun, yumuşak içimli bir demleme kahvesi.", en: "A full-bodied, smooth-drinking brewed coffee." },
  photo: 1,
  category: "kahve",
  tags: ["demleme"],
  profile: { strength: 2, sweetness: 0, milkiness: 0 },
  servingMl: 450,
  methods: [
    {
      id: "press",
      label: { tr: "French Press ile", en: "With a French press" },
      equipment: [
        { itemId: "french-press" },
        { itemId: "su-isiticisi" },
        { itemId: "kahve-degirmeni" },
        { itemId: "terazi", optional: true },
      ],
      ingredients: [
        { itemId: "kahve-cekirdegi", amount: { tr: "30 g", en: "30 g" } },
        { itemId: "su", amount: { tr: "450 ml", en: "450 ml" } },
      ],
      steps: [
        {
          text: { tr: "30 g kahve çekirdeğini iri öğüt.", en: "Grind 30 g of coffee beans coarse." },
          animation: { type: "grind", vessel: "grinder", params: { amount: 30 } },
          tip: { tr: "Terazin yoksa: 1 ölçü kaşığı yaklaşık 7 g.", en: "No scale? One coffee scoop is about 7 g." },
        },
        {
          text: { tr: "Kahveyi presse koy ve 93–96°C'deki suyu ekle.", en: "Put the coffee in the press and add water at 93–96°C." },
          animation: { type: "pour", vessel: "frenchPress", params: { liquid: "water", amount: 450, base: ["grounds"] } },
        },
        {
          text: { tr: "Karıştır ve kapağı kapat.", en: "Stir and put the lid on." },
          animation: { type: "stir", vessel: "frenchPress", params: { base: ["brewedCoffee"] } },
        },
        {
          text: { tr: "4 dakika bekle.", en: "Wait 4 minutes." },
          animation: { type: "timer", vessel: "frenchPress", params: { base: ["brewedCoffee"] } },
          timerSec: 240,
        },
        {
          text: { tr: "Pistonu yavaşça bastır ve hemen servis et.", en: "Slowly press the plunger down and serve immediately." },
          animation: { type: "press", vessel: "frenchPress", params: { base: ["brewedCoffee"] } },
          tip: { tr: "Bekletirsen kahve acılaşır; hepsini başka bir kaba aktar.", en: "If left sitting, the coffee turns bitter; pour it all into another container." },
        },
      ],
    },
  ],
};

const VANILLA_SYRUP_STEP: Step = {
  text: { tr: "Fincanın dibine 15–20 ml vanilya şurubu koy.", en: "Put 15–20 ml of vanilla syrup in the bottom of the cup." },
  animation: { type: "pour", vessel: "cup", params: { liquid: "syrup", amount: 20 } },
};

const latte: Recipe = {
  id: "latte",
  name: { tr: "Latte", en: "Latte" },
  description: { tr: "Yumuşak, sütlü ve kadifemsi köpüklü bir klasik.", en: "A soft, milky classic with velvety foam." },
  photo: 1,
  category: "kahve",
  tags: ["sutlu"],
  profile: { strength: 1, sweetness: 1, milkiness: 3 },
  servingMl: 250,
  methods: [
    {
      id: "makine",
      label: { tr: "Espresso makinesiyle", en: "With an espresso machine" },
      equipment: [{ itemId: "espresso-makinesi" }, { itemId: "sut-kopurtucu" }, { itemId: "fincan" }],
      ingredients: [
        { itemId: "kahve-cekirdegi", amount: { tr: "18 g", en: "18 g" } },
        { itemId: "sut", amount: { tr: "200 ml", en: "200 ml" } },
        { itemId: "seker", amount: { tr: "isteğe göre", en: "to taste" }, optional: true },
      ],
      steps: [
        {
          text: { tr: "Fincana çift shot (yaklaşık 36 g) espresso al.", en: "Pull a double shot (about 36 g) of espresso into the cup." },
          animation: { type: "extract", vessel: "machine", params: { amount: 36 } },
          timerSec: 30,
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
          text: { tr: "Alt hazneye valf hizasına kadar sıcak su koy.", en: "Fill the bottom chamber with hot water up to the valve." },
          animation: { type: "pour", vessel: "moka", params: { liquid: "water", amount: 150 } },
        },
        {
          text: { tr: "Kahveyi hazneye bastırmadan, düz bir şekilde doldur.", en: "Fill the basket with coffee, level and without tamping." },
          animation: { type: "pour", vessel: "moka", params: { liquid: "grounds", base: ["water"] } },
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
  // Katalog genişlemesi: aromalı tarif. Vanilya şurup ekler, sütü azaltır, adım ekler, tatlılığı artırır.
  aromas: [
    { id: "sade", label: { tr: "Sade", en: "Plain" } },
    {
      id: "vanilya",
      label: { tr: "Vanilya", en: "Vanilla" },
      sweetness: 2,
      methods: {
        makine: {
          ingredients: [
            { itemId: "kahve-cekirdegi", amount: { tr: "18 g", en: "18 g" } },
            { itemId: "vanilya-surubu", amount: { tr: "15–20 ml", en: "15–20 ml" } },
            { itemId: "sut", amount: { tr: "180 ml", en: "180 ml" } },
          ],
          steps: [
            VANILLA_SYRUP_STEP,
            {
              text: { tr: "Şurubun üstüne çift shot (yaklaşık 36 g) espresso al.", en: "Pull a double shot (about 36 g) of espresso over the syrup." },
              animation: { type: "extract", vessel: "machine", params: { amount: 36 } },
              timerSec: 30,
            },
            {
              text: { tr: "180 ml sütü 60–65°C'ye kadar ısıtıp ince bir köpük oluştur.", en: "Heat 180 ml of milk to 60–65°C and create a fine foam." },
              animation: { type: "froth", vessel: "pitcher", params: { amount: 180 } },
            },
            {
              text: { tr: "Sütü espressonun ortasından yavaşça dök.", en: "Slowly pour the milk into the center of the espresso." },
              animation: { type: "pour", vessel: "cup", params: { liquid: "milk", amount: 180, base: ["syrup", "espresso"] } },
            },
          ],
        },
        moka: {
          ingredients: [
            { itemId: "filtre-kahve", amount: { tr: "15 g", en: "15 g" } },
            { itemId: "su", amount: { tr: "150 ml", en: "150 ml" } },
            { itemId: "vanilya-surubu", amount: { tr: "15–20 ml", en: "15–20 ml" } },
            { itemId: "sut", amount: { tr: "180 ml", en: "180 ml" } },
          ],
          steps: [
            {
              text: { tr: "Alt hazneye valf hizasına kadar sıcak su koy.", en: "Fill the bottom chamber with hot water up to the valve." },
              animation: { type: "pour", vessel: "moka", params: { liquid: "water", amount: 150 } },
            },
            {
              text: { tr: "Kahveyi hazneye bastırmadan, düz bir şekilde doldur.", en: "Fill the basket with coffee, level and without tamping." },
              animation: { type: "pour", vessel: "moka", params: { liquid: "grounds", base: ["water"] } },
            },
            {
              text: { tr: "Orta ateşte, fokurdama sesi gelene kadar demle.", en: "Brew over medium heat until you hear it gurgle." },
              animation: { type: "steam", vessel: "moka", params: { base: ["brewedCoffee"] } },
              timerSec: 300,
            },
            {
              text: { tr: "180 ml sütü ısıtıp köpürt.", en: "Heat and froth 180 ml of milk." },
              animation: { type: "froth", vessel: "pitcher", params: { amount: 180 } },
            },
            VANILLA_SYRUP_STEP,
            {
              text: { tr: "Kahveyi şurubun üstüne, ardından sütü dök.", en: "Pour the coffee over the syrup, then the milk." },
              animation: { type: "pour", vessel: "cup", params: { liquid: "milk", amount: 180, base: ["syrup", "brewedCoffee"] } },
            },
          ],
        },
      },
    },
  ],
};

// Katalog genişlemesi: "diğer" kategorisinden bir içecek (Keşfet sekmeleri, Tezgâh Yolu).
const sicakCikolata: Recipe = {
  id: "sicak-cikolata",
  name: { tr: "Sıcak Çikolata", en: "Hot Chocolate" },
  description: { tr: "Sütte eritilmiş kakaoyla yoğun bir içecek.", en: "A rich drink of cocoa melted into milk." },
  photo: 1,
  category: "diger",
  tags: ["sutlu", "tatli"],
  profile: { strength: 0, sweetness: 2, milkiness: 3 },
  servingMl: 250,
  methods: [
    {
      id: "tencere",
      label: { tr: "Tencerede", en: "In a pot" },
      equipment: [{ itemId: "fincan" }],
      ingredients: [
        { itemId: "sut", amount: { tr: "250 ml", en: "250 ml" } },
        { itemId: "kakao", amount: { tr: "2 yemek kaşığı", en: "2 tablespoons" } },
        { itemId: "seker", amount: { tr: "isteğe göre", en: "to taste" }, optional: true },
      ],
      steps: [
        {
          text: { tr: "250 ml sütü fincana dök.", en: "Pour 250 ml of milk into the cup." },
          animation: { type: "pour", vessel: "cup", params: { liquid: "milk", amount: 250 } },
        },
        {
          text: { tr: "Kakaoyu ekleyip topak kalmayana dek karıştır.", en: "Add the cocoa and stir until no lumps remain." },
          animation: { type: "stir", vessel: "cup", params: { base: ["milk", "chocolate"] } },
        },
      ],
    },
  ],
};

export const FIXTURE_RECIPES: readonly Recipe[] = [espresso, latte, frenchPress, sicakCikolata];

const lesson = (skill: string, en: string) => ({
  skill: { tr: skill, en },
  why: { tr: `${skill} neden önemli.`, en: `Why ${en} matters.` },
  how: [{ tr: `${skill}: ilk adım.`, en: `${en}: first step.` }, { tr: `${skill}: ikinci adım.`, en: `${en}: second step.` }],
  avoid: { tr: `${skill}: yaygın hata.`, en: `${en}: common mistake.` },
});

// Gerçek bölüm id'leri (demleme, espresso): bölüm rozetleri test kataloğunda da çalışır.
// Tezgâh Yolu: tek bölüm, sıcak çikolata (bölüm rozeti gerçek rozetlerde yok).
export const FIXTURE_PATHS: readonly Path[] = [
  {
    id: "kahve",
    title: { tr: "Kahve Yolu", en: "Coffee Path" },
    chapters: [
      {
        id: "demleme",
        title: { tr: "Demlemenin temeli", en: "Brewing basics" },
        badgeId: "bolum-demleme",
        stops: [{ recipeId: "french-press", lesson: lesson("Oran ve süre", "Ratio and time") }],
      },
      {
        id: "espresso",
        title: { tr: "Espresso", en: "Espresso" },
        badgeId: "bolum-espresso",
        stops: [
          { recipeId: "espresso", lesson: lesson("Shot'ı ayarlamak", "Dialing in a shot") },
          { recipeId: "latte", lesson: lesson("Mikroköpük", "Microfoam") },
        ],
      },
    ],
  },
  {
    id: "tezgah",
    title: { tr: "Tezgâh Yolu", en: "Counter Path" },
    chapters: [
      {
        id: "sutlu-sicaklar",
        title: { tr: "Sütlü sıcaklar", en: "Warm & milky" },
        badgeId: "bolum-sutlu-sicaklar",
        stops: [{ recipeId: "sicak-cikolata", lesson: lesson("Çikolatayı eritmek", "Melting chocolate") }],
      },
    ],
  },
];
