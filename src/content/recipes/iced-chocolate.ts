// Buzlu Çikolata (içerik 3. grup, diğer içecekler). Değerler tarif-kaynaklari.md §15 D2'den (kullanıcı onaylı, 2026-12-18):
// 40 g rendelenmiş tablet çikolata 100 ml sıcak sütte (kaynatmadan) erir, ~2 dk dinlenir; shaker'a buz, 100 ml soğuk süt
// ve çikolatalı süt, kısa çalkala (10 sn, Claude'un seçimi). Bitter'de isteğe göre 2 çay kaşığı şeker; beyaz şekersiz.
import type { LocalizedText } from "../../i18n/lang";
import type { Aroma, Method, Recipe, Step } from "../types";

interface Chocolate {
  itemId: string;
  /** "bitter çikolatayı" */
  it: LocalizedText;
  sugar: boolean;
}

const DARK: Chocolate = { itemId: "bitter-cikolata", it: { tr: "bitter çikolatayı", en: "dark chocolate" }, sugar: true };
const WHITE: Chocolate = { itemId: "beyaz-cikolata", it: { tr: "beyaz çikolatayı", en: "white chocolate" }, sugar: false };

function body(c: Chocolate): Required<Pick<Method, "ingredients" | "steps">> {
  const melt: LocalizedText = c.sugar
    ? { tr: "Ocaktan al, çikolatayı ve istersen 2 çay kaşığı şekeri ekle; eriyene kadar çırp.", en: "Take it off the heat, add the chocolate and, if you like, 2 teaspoons of sugar; whisk until melted." }
    : { tr: "Ocaktan al, çikolatayı ekle ve eriyene kadar çırp.", en: "Take it off the heat, add the chocolate and whisk until melted." };
  const steps: Step[] = [
    {
      text: { tr: `40 g ${c.it.tr} rendele.`, en: `Grate 40 g of ${c.it.en}.` },
      animation: { type: "pour", vessel: "cup", params: { liquid: "chocolate", cold: true } },
      tip: { tr: "Tablet çikolata kullan; damla çikolata zor erir.", en: "Use bar chocolate; chocolate chips melt poorly." },
    },
    {
      text: { tr: "100 ml sütü tencerede buhar çıkana kadar ısıt, kaynatma.", en: "Heat 100 ml of milk in a pot until it steams, without boiling." },
      animation: { type: "steam", vessel: "pot", params: { base: ["milk"] } },
    },
    {
      text: melt,
      animation: { type: "whisk", vessel: "pot", params: { base: ["milk", "chocolate"] } },
      ...(c === WHITE
        ? { tip: { tr: "Beyaz çikolata kolay yanar; ateşe geri koyma.", en: "White chocolate burns easily; don't put it back on the heat." } }
        : {}),
    },
    {
      text: { tr: "Çikolatalı sütü 2 dakika dinlendir.", en: "Let the chocolate milk rest for 2 minutes." },
      animation: { type: "timer", vessel: "pot", params: { base: ["chocolate"] } },
      timerSec: 120,
      tip: { tr: "Çok sıcakken buza dökersen buz hemen erir ve içecek sulanır.", en: "Poured over ice while very hot, it melts the ice straight away and waters the drink down." },
    },
    {
      text: { tr: "Shaker'ı yarısına kadar buzla doldur, 100 ml soğuk sütü ve çikolatalı sütü ekle.", en: "Fill the shaker halfway with ice and add 100 ml of cold milk and the chocolate milk." },
      // İki sıvı birlikte eklenir: sayaç yok.
      animation: { type: "pour", vessel: "shaker", params: { liquid: "chocolate", base: ["ice", "milk"] } },
    },
    {
      text: { tr: "Kapağı kapat ve 10 saniye çalkala.", en: "Close the lid and shake for 10 seconds." },
      animation: { type: "shake", vessel: "shaker", params: { base: ["ice", "chocolate"] } },
      timerSec: 10,
      tip: {
        tr: "Shaker'ın yoksa kapaklı bir kavanoz kullan ya da bardakta buzun üstüne döküp karıştır.",
        en: "No shaker? Use a lidded jar, or pour it over ice in the glass and stir.",
      },
    },
    {
      text: { tr: "Buzuyla birlikte bir bardağa dök.", en: "Pour it, ice included, into a glass." },
      animation: { type: "pour", vessel: "glass", params: { liquid: "chocolate", base: ["ice"] } },
    },
  ];
  return {
    ingredients: [
      { itemId: "sut", amount: { tr: "100 ml (sıcak) + 100 ml (soğuk)", en: "100 ml (hot) + 100 ml (cold)" } },
      { itemId: c.itemId, amount: { tr: "40 g", en: "40 g" } },
      ...(c.sugar ? [{ itemId: "seker", amount: { tr: "2 çay kaşığı", en: "2 teaspoons" }, optional: true }] : []),
      { itemId: "buz", amount: { tr: "shaker'ın yarısı", en: "half a shaker" } },
    ],
    steps,
  };
}

const aroma = (id: string, label: LocalizedText, c: Chocolate): Aroma => ({ id, label, methods: { shaker: body(c) } });

export const icedChocolate: Recipe = {
  id: "iced-chocolate",
  name: { tr: "Buzlu Çikolata", en: "Iced Chocolate" },
  description: { tr: "Sıcak sütte eritilen çikolata, buzla çalkalanıp soğutulur.", en: "Chocolate melted in hot milk, then shaken with ice to chill." },
  photo: require("../../../assets/photos/iced-chocolate.webp"),
  category: "diger",
  tags: ["sutlu", "tatli", "soguk"],
  profile: { strength: 0, sweetness: 2, milkiness: 3 },
  servingMl: 300,
  methods: [
    {
      id: "shaker",
      label: { tr: "Shaker ile", en: "With a shaker" },
      equipment: [{ itemId: "shaker", optional: true }, { itemId: "bardak" }],
      ...body(DARK),
    },
  ],
  aromas: [
    { id: "bitter", label: { tr: "Bitter", en: "Dark" } },
    aroma("beyaz-cikolata", { tr: "Beyaz çikolata", en: "White chocolate" }, WHITE),
  ],
};
