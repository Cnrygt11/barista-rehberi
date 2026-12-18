import type { Method } from "../content/types";
import { sceneAt } from "./timelines";
import type { AnimationSpec, LiquidId, VesselId } from "./types";

const SERVING: readonly VesselId[] = ["cup", "glass", "demitasse"];

/**
 * Kapanış ekranının ("Yaptım!" sonrası) sahnesi: yapılan kahve, servis kabında.
 * - Yöntemin son servis adımının (fincan, bardak, espresso fincanı) kabı ve bitiş katmanları.
 * - Makinede biten espresso: espresso fincanında; önce fincana bir şey konduysa (Americano'da su)
 *   o fincanda, onun üstünde.
 * - Servis kabına dökmeyen demlemeler (French Press, V60, Chemex, AeroPress): fincanda demlenmiş kahve.
 * Sıcak içecek buharlı; buzlu ya da soğuk dökülen (blenderdan) içecek buharsız ve durağan.
 */
export function closingScene(method: Method): AnimationSpec {
  const steps = method.steps;
  // Buz sahnede katman değil küp olarak çizilir (sceneAt): küp varsa tabana buz geri eklenir.
  const endLayers = (i: number): LiquidId[] => {
    const end = sceneAt(steps[i].animation, 1, { timerSec: steps[i].timerSec });
    const liquids = end.layers.map((l) => l.liquid);
    return end.cubes ? ["ice", ...liquids] : liquids;
  };

  let vessel: VesselId = "cup";
  let layers: LiquidId[] = ["brewedCoffee"];
  let cold = false;
  for (let i = steps.length - 1; i >= 0; i--) {
    const animation = steps[i].animation;
    if (SERVING.includes(animation.vessel)) {
      vessel = animation.vessel;
      layers = endLayers(i);
      cold = animation.type === "pour" && animation.params.cold === true;
      break;
    }
    if (animation.type === "extract") {
      // Tartma adımındaki öğütülmüş kahve (fincana dökülen toz) servis fincanı sayılmaz.
      const servedInCup = (a: AnimationSpec) =>
        a.vessel === "cup" && !(a.type === "pour" && a.params.liquid === "grounds");
      let cup = -1;
      for (let j = i - 1; j >= 0 && cup < 0; j--) if (servedInCup(steps[j].animation)) cup = j;
      vessel = cup >= 0 ? "cup" : "demitasse";
      layers = [...(cup >= 0 ? endLayers(cup) : []), ...endLayers(i)];
      break;
    }
  }

  return cold || layers.includes("ice")
    ? { type: "timer", vessel, params: { base: layers, still: true } }
    : { type: "steam", vessel, params: { base: layers } };
}
