import type { Recipe } from "../types";
import { affogato } from "./affogato";
import { americano } from "./americano";
import { cappuccino } from "./cappuccino";
import { caramelMacchiato } from "./caramel-macchiato";
import { cortado } from "./cortado";
import { dalgona } from "./dalgona";
import { doppio } from "./doppio";
import { espresso } from "./espresso";
import { espressoConPanna } from "./espresso-con-panna";
import { espressoMacchiato } from "./espresso-macchiato";
import { flatWhite } from "./flat-white";
import { frenchPress } from "./french-press";
import { latte } from "./latte";
import { latteMacchiato } from "./latte-macchiato";
import { lungo } from "./lungo";
import { mocha } from "./mocha";
import { vanillaLatte } from "./vanilla-latte";
import { ristretto } from "./ristretto";
import { turkKahvesi } from "./turk-kahvesi";

export const RECIPES: readonly Recipe[] = [
  espresso,
  latte,
  frenchPress,
  // Sert & Yoğun
  ristretto,
  doppio,
  lungo,
  americano,
  turkKahvesi,
  // Sütlü & Yumuşak
  cappuccino,
  flatWhite,
  cortado,
  espressoMacchiato,
  latteMacchiato,
  // Tatlı
  mocha,
  caramelMacchiato,
  vanillaLatte,
  affogato,
  espressoConPanna,
  dalgona,
];

export function getRecipe(id: string): Recipe | undefined {
  return RECIPES.find((recipe) => recipe.id === id);
}
