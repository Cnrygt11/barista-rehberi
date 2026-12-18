import type { Recipe } from "../types";
import { aeropress } from "./aeropress";
import { affogato } from "./affogato";
import { americano } from "./americano";
import { blendedIcedCoffee } from "./blended-iced-coffee";
import { dripCoffee } from "./drip-coffee";
import { icedCappuccino } from "./iced-cappuccino";
import { shakenEspresso } from "./shaken-espresso";
import { sutluTurkKahvesi } from "./sutlu-turk-kahvesi";
import { cappuccino } from "./cappuccino";
import { caramelMacchiato } from "./caramel-macchiato";
import { chemex } from "./chemex";
import { coldBrew } from "./cold-brew";
import { cortado } from "./cortado";
import { dalgona } from "./dalgona";
import { doppio } from "./doppio";
import { espresso } from "./espresso";
import { espressoConPanna } from "./espresso-con-panna";
import { espressoMacchiato } from "./espresso-macchiato";
import { espressoTonic } from "./espresso-tonic";
import { flatWhite } from "./flat-white";
import { frappe } from "./frappe";
import { frenchPress } from "./french-press";
import { icedAmericano } from "./iced-americano";
import { icedLatte } from "./iced-latte";
import { icedMocha } from "./iced-mocha";
import { latte } from "./latte";
import { latteMacchiato } from "./latte-macchiato";
import { lungo } from "./lungo";
import { mocha } from "./mocha";
import { mokaPot } from "./moka-pot";
import { v60 } from "./v60";
import { ristretto } from "./ristretto";
import { turkKahvesi } from "./turk-kahvesi";
import { hotChocolate } from "./hot-chocolate";
import { icedChocolate } from "./iced-chocolate";
import { chaiLatte } from "./chai-latte";
import { icedChaiLatte } from "./iced-chai-latte";
import { matchaLatte } from "./matcha-latte";
import { icedMatchaLatte } from "./iced-matcha-latte";
import { milkshake } from "./milkshake";
import { smoothie } from "./smoothie";
import { fruitSlush } from "./fruit-slush";
import { lemonade } from "./lemonade";
import { virginMojito } from "./virgin-mojito";
import { icedTea } from "./iced-tea";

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
  sutluTurkKahvesi,
  cappuccino,
  flatWhite,
  cortado,
  espressoMacchiato,
  latteMacchiato,
  // Tatlı
  mocha,
  caramelMacchiato,
  affogato,
  espressoConPanna,
  dalgona,
  // Soğuk
  icedAmericano,
  icedLatte,
  icedMocha,
  coldBrew,
  frappe,
  espressoTonic,
  shakenEspresso,
  blendedIcedCoffee,
  icedCappuccino,
  // Demleme
  dripCoffee,
  v60,
  chemex,
  aeropress,
  mokaPot,
  // Diğer içecekler: sütlü sıcaklar, matcha, blender, ferahlatıcılar
  hotChocolate,
  icedChocolate,
  chaiLatte,
  icedChaiLatte,
  matchaLatte,
  icedMatchaLatte,
  milkshake,
  smoothie,
  fruitSlush,
  lemonade,
  virginMojito,
  icedTea,
];

const BY_ID: ReadonlyMap<string, Recipe> = new Map(RECIPES.map((recipe) => [recipe.id, recipe]));

export function getRecipe(id: string): Recipe | undefined {
  return BY_ID.get(id);
}
