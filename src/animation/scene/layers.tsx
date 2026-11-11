import { LinearGradient, Rect, Text, vec, type SkFont } from "@shopify/react-native-skia";
import { useDerivedValue, type SharedValue } from "react-native-reanimated";

import { TYPE } from "@/theme/typography";
import type { LiquidId, SceneState } from "../types";
import { blendBand, levelAt, type InnerBox } from "../vessels";
import { liquidColor, type SlotProps } from "./shared";

/** Katman adı bu kalınlığın üstünde görünür (iç yüksekliğe oranla). */
const LABEL_MIN = 0.06;
const LABEL_X = 10;
/** Komşu katman adları arasındaki en küçük satır aralığı. */
const LABEL_GAP = 14;

/** Bir katmanın düz renkli bandı; üstündeki katmanın altına hafifçe uzar (dikiş görünmesin). */
export function LayerSlot({ scene, index, inner, palette }: SlotProps) {
  const y = useDerivedValue(() => {
    const l = scene.value.layers[index];
    if (!l) return inner.bottom;
    const seam = index < scene.value.layers.length - 1 ? 0.75 : 0;
    return levelAt(inner, l.to) - seam;
  });
  const height = useDerivedValue(() => {
    const l = scene.value.layers[index];
    if (!l) return 0;
    const seam = index < scene.value.layers.length - 1 ? 0.75 : 0;
    return (l.to - l.from) * (inner.bottom - inner.top) + seam + (index === 0 ? 2 : 0);
  });
  const color = useDerivedValue(() => liquidColor(palette, scene.value.layers[index]?.liquid));
  return <Rect x={inner.left - 2} y={y} width={inner.right - inner.left + 4} height={height} color={color} />;
}

/** Karıştırmada iki katman arasındaki dikey geçiş (alt renkten üst renge). */
export function BandSlot({ scene, index, inner, palette }: SlotProps) {
  const band = useDerivedValue(() => {
    const s = scene.value;
    const lower = s.layers[index];
    const upper = s.layers[index + 1];
    if (!lower || !upper) return { y: inner.bottom, h: 0 };
    const h = blendBand(lower, upper, s.blend) * (inner.bottom - inner.top);
    return { y: levelAt(inner, lower.to) - h / 2, h };
  });
  const y = useDerivedValue(() => band.value.y);
  const height = useDerivedValue(() => band.value.h);
  const start = useDerivedValue(() => vec(0, band.value.y + band.value.h));
  const end = useDerivedValue(() => vec(0, band.value.y));
  const colors = useDerivedValue(() => {
    const s = scene.value;
    return [liquidColor(palette, s.layers[index]?.liquid), liquidColor(palette, s.layers[index + 1]?.liquid)];
  });
  return (
    <Rect x={inner.left - 2} y={y} width={inner.right - inner.left + 4} height={height}>
      <LinearGradient start={start} end={end} colors={colors} />
    </Rect>
  );
}

/**
 * Katman adlarının yerleşimi: kalın katmanların ortasında; yakın düşen adlar
 * üst üste binmesin diye yukarı itilir. Görünmeyen ad için alpha 0.
 */
export function labelLayout(scene: SceneState, inner: InnerBox): { y: number; alpha: number }[] {
  "worklet";
  const out: { y: number; alpha: number }[] = [];
  let prev = Infinity;
  for (let i = 0; i < scene.layers.length; i++) {
    const l = scene.layers[i];
    const k = (l.to - l.from - LABEL_MIN) / 0.03;
    const alpha = k < 0 ? 0 : k > 1 ? 1 : k;
    let y = levelAt(inner, (l.from + l.to) / 2) + TYPE.caption.fontSize * 0.35;
    if (alpha > 0) {
      if (y > prev - LABEL_GAP) y = prev - LABEL_GAP;
      prev = y;
    }
    out.push({ y, alpha });
  }
  return out;
}

/** Katmanın adı: kabın solunda, kalın katmanlarda. */
export function LabelSlot({ layout, scene, index, font, color, names }: { layout: SharedValue<{ y: number; alpha: number }[]>; scene: SharedValue<SceneState>; index: number; font: SkFont | null; color: string; names: Record<LiquidId, string> }) {
  const text = useDerivedValue(() => {
    const l = scene.value.layers[index];
    return l ? names[l.liquid] ?? "" : "";
  });
  const y = useDerivedValue(() => layout.value[index]?.y ?? 0);
  const opacity = useDerivedValue(() => layout.value[index]?.alpha ?? 0);
  return <Text x={LABEL_X} y={y} text={text} font={font} color={color} opacity={opacity} />;
}
