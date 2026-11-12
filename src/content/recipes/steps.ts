// Sütlü ve tatlı tariflerin ortak adım blokları (Aşama 6). Değerler tarif-kaynaklari.md'den:
// çift shot 18 g → ~36 g, 25–30 sn (§1); Moka 15 g, valf hizasına kadar ~150 ml oda sıcaklığında su (§0.3, §6);
// köpürtücüsüz süt: kavanozun en fazla 1/3'ü, 30–60 sn çalkala, kapağı açık 30 sn mikrodalga (§1).
import type { LiquidId, VesselId } from "../../animation/types";
import type { LocalizedText } from "../../i18n/lang";
import type { Step } from "../types";

export const TABLESPOON_TIP: LocalizedText = {
  tr: "Terazin yoksa: 1 düz yemek kaşığı yaklaşık 5 g.",
  en: "No scale? 1 level tablespoon is about 5 g.",
};

export const JAR_FROTH_TIP: LocalizedText = {
  tr: "Köpürtücün yoksa: kapaklı bir kavanozu en fazla 1/3'üne kadar sütle doldur, 30–60 saniye çalkala, kapağını açıp 30 saniye mikrodalgada ısıt. Bu yöntem gerçek mikroköpük değil, hafif bir köpük verir.",
  en: "No frother? Fill a lidded jar no more than 1/3 with milk, shake it for 30–60 seconds, then microwave it with the lid off for 30 seconds. This gives a light foam rather than true microfoam.",
};

export const THERMOMETER_TIP: LocalizedText = {
  tr: "Termometren yoksa sürahi elle tutulamayacak kadar ısınınca dur.",
  en: "If you have no thermometer, stop when the pitcher gets too hot to hold.",
};

/** Çift shot: 18 g tart, çift sepete tamp, `into` kabına ~36 g çek. */
export function doubleShot(into: LocalizedText): Step[] {
  return [
    {
      text: { tr: "18 g ince öğütülmüş kahve tart.", en: "Weigh out 18 g of finely ground coffee." },
      animation: { type: "grind", vessel: "grinder", params: { amount: 18 } },
      tip: TABLESPOON_TIP,
    },
    {
      text: { tr: "Kahveyi çift shot sepetine koy, yüzeyi düzleştirip sıkıca bastır (tamp).", en: "Put the coffee in the double-shot basket, level the surface and tamp it down firmly." },
      animation: { type: "press", vessel: "machine", params: { base: ["grounds"] } },
    },
    {
      text: { tr: `${into.tr} 25–30 saniyede yaklaşık 36 g espresso al.`, en: `In 25–30 seconds, pull about 36 g of espresso ${into.en}.` },
      animation: { type: "extract", vessel: "machine", params: { amount: 36 } },
      timerSec: 30,
      tip: { tr: "Kahve espresso için ince öğütülmüş olmalı; filtre kahve öğütümü fazla iridir.", en: "The coffee should be ground fine for espresso; a filter grind is too coarse." },
    },
  ];
}

/** 3 fincanlık Moka ile demleme: su, kahve, vidalama, ocak. */
export function mokaBrew(): Step[] {
  return [
    {
      text: { tr: "Alt hazneye valf hizasına kadar (yaklaşık 150 ml) oda sıcaklığında su koy.", en: "Fill the bottom chamber with room-temperature water up to the valve (about 150 ml)." },
      animation: { type: "pour", vessel: "moka", params: { liquid: "water", amount: 150 } },
      tip: { tr: "Sıcak suyla başlarsan kahve daha az acı olur; alt hazneyi bezle tut.", en: "Starting with hot water makes the coffee less bitter; hold the bottom chamber with a cloth." },
    },
    {
      text: { tr: "Huniyi alt hazneye yerleştir ve 15 g kahveyle bastırmadan, düz bir şekilde doldur.", en: "Set the funnel in the bottom chamber and fill it with 15 g of coffee, level and untamped." },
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
      tip: { tr: "Fokurdama başlayınca hemen ocaktan al.", en: "Take it off the heat as soon as it starts to gurgle." },
    },
  ];
}

/** Moka kahvesinin ~60 ml'sini (çift shot karşılığı) `into` kabına döker. */
export function mokaPour(into: LocalizedText, vessel: VesselId, base?: LiquidId[]): Step {
  return {
    text: { tr: `${into.tr} yaklaşık 60 ml moka kahvesi dök.`, en: `Pour about 60 ml of moka coffee ${into.en}.` },
    animation: { type: "pour", vessel, params: { liquid: "brewedCoffee", amount: 60, ...(base ? { base } : {}) } },
    tip: { tr: "3 fincanlık moka pot 2 içeceğe yeter.", en: "A 3-cup moka pot makes enough for 2 drinks." },
  };
}
