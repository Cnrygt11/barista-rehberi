import { clamp01, counterAt, easeInOut, segment, stack } from "./helpers";
import type { Part } from "./helpers";
import type { AnimationSpec, LiquidId } from "../types";

type BlendSpec = Extract<AnimationSpec, { type: "blend" }>;

const LEVEL = 0.6;
/** Bıçağın bütün oynatmadaki dönüşü (radyan); yan bakışta kısalıp uzayarak görünür. */
const TURNS = 28;
/** Katmanların karışıp tek sonuca döndüğü an. */
const MIXED = 0.7;

/**
 * Blender: taban katmanları (buz küp olarak) bıçak dönerken karışır, sonra tek bir `result`
 * katmanı kalır (milkshake, smoothie, frozen). Boşta durağan.
 */
export const blendPart: Part<BlendSpec> = {
  durationMs: 3000,
  timeline(spec, progress) {
    "worklet";
    const p = clamp01(progress);
    const base: LiquidId[] = spec.params?.base && spec.params.base.length > 0 ? [...spec.params.base] : ["milk"];
    // Doğrulayıcı sonucu ister; yine de eksikse taban rengiyle biter (çizim çökmesin).
    const result: LiquidId = spec.params?.result ?? base[base.length - 1];
    const mixing = p < MIXED;
    // Buz küp olarak çizildiği için görünen sıvı yalnızca buz dışındaki katmanlardır; sonuç o
    // seviyeden başlar ve buz ezildikçe tam seviyeye yükselir (geçişte zıplama yok).
    let liquids = 0;
    for (let i = 0; i < base.length; i++) if (base[i] !== "ice") liquids++;
    const visible = (LEVEL * liquids) / base.length;
    const height = visible + (LEVEL - visible) * easeInOut(segment(p, MIXED, 1));
    return {
      vessel: spec.vessel,
      layers: mixing ? stack(base, base.map(() => LEVEL / base.length)) : stack([result], [height]),
      blend: mixing ? easeInOut(segment(p, 0.15, MIXED)) : 1,
      spin: TURNS * p,
      counter: counterAt(spec, p),
    };
  },
  idle() {
    "worklet";
    return { spin: TURNS, blend: 1 }; // bıçak durur
  },
};
