import { Circle, Group, Line, Path, RoundedRect, vec } from "@shopify/react-native-skia";
import { useMemo } from "react";
import { useDerivedValue, type SharedValue } from "react-native-reanimated";

import type { SceneState } from "../types";
import { levelAt, type InnerBox } from "../vessels";
import { liquidColor, type ScenePalette, type svgPath } from "./shared";

// Köpük dokusu ve kabarcıklar: iç genişliğe göre x, yüzeyden derinlik (px).
export const DOTS = [
  { fx: 0.14, dy: 4, r: 1.8 },
  { fx: 0.3, dy: 9, r: 2.4 },
  { fx: 0.46, dy: 3.5, r: 1.6 },
  { fx: 0.58, dy: 11, r: 2 },
  { fx: 0.72, dy: 5, r: 2.6 },
  { fx: 0.86, dy: 10, r: 1.7 },
  { fx: 0.38, dy: 15, r: 1.5 },
];

export function Dot({ scene, inner, color, fx, dy, r }: { scene: SharedValue<SceneState>; inner: InnerBox; color: string; fx: number; dy: number; r: number }) {
  // köpük varsa en üstteki köpük katmanına, yoksa (bloom) en üst katmana oturur
  const target = useDerivedValue(() => {
    const s = scene.value;
    let foam = -1;
    for (let i = s.layers.length - 1; i >= 0; i--) {
      if (s.layers[i].liquid === "foam") {
        foam = i;
        break;
      }
    }
    const i = foam >= 0 ? foam : s.bubbles !== undefined ? s.layers.length - 1 : -1;
    const b = s.bubbles ?? 0;
    if (i < 0) return { y: inner.bottom, alpha: 0 };
    const l = s.layers[i];
    const depth = (l.to - l.from) * (inner.bottom - inner.top);
    if (depth < dy + r) return { y: inner.bottom, alpha: 0 };
    const alpha = foam >= 0 ? 0.55 + 0.45 * b : b;
    return { y: levelAt(inner, l.to) + dy * (1 - 0.2 * b), alpha };
  });
  const cy = useDerivedValue(() => target.value.y);
  const opacity = useDerivedValue(() => target.value.alpha);
  return <Circle cx={inner.left + fx * (inner.right - inner.left)} cy={cy} r={r} color={color} opacity={opacity} />;
}

/** Buz küpü: düşer, kabın iç alanına kırpılır. */
export function Cube({ scene, index, inner, color }: { scene: SharedValue<SceneState>; index: number; inner: InnerBox; color: string }) {
  const w = inner.right - inner.left;
  const tilt = [0.18, -0.12, 0.3, -0.24][index % 4];
  const size = useDerivedValue(() => {
    const c = scene.value.cubes?.[index];
    return c ? 2 * c.r * w * 1.05 : 0;
  });
  const transform = useDerivedValue(() => {
    const c = scene.value.cubes?.[index];
    const x = c ? inner.left + c.x * w : inner.left;
    const y = c ? levelAt(inner, c.y) : inner.bottom;
    return [{ translateX: x }, { translateY: y }, { rotate: tilt }];
  });
  const x = useDerivedValue(() => -size.value / 2);
  return (
    <Group transform={transform}>
      <RoundedRect x={x} y={x} width={size} height={size} r={4} color={color} />
    </Group>
  );
}

/** Buhar kıvrımı (yerel koordinat: dipte 0, yukarı doğru eksi). */
const WISP = "M0 0 C-7 -6 7 -12 0 -18 C-7 -24 7 -30 0 -36";
export const WISPS = [
  { dx: -18, phase: 0.15, scale: 0.8 },
  { dx: 0, phase: 0.5, scale: 1 },
  { dx: 18, phase: 0.85, scale: 0.75 },
];

export function Wisp({ scene, idleT, x, y, phase, scale, color }: { scene: SharedValue<SceneState>; idleT: SharedValue<number>; x: number; y: number; phase: number; scale: number; color: string }) {
  // döngüde yavaşça yükselir; tepede sönüp dipte yeniden belirir
  const cycle = useDerivedValue(() => {
    const c = idleT.value * 0.35 + phase;
    return c - Math.floor(c);
  });
  const transform = useDerivedValue(() => [{ translateX: x }, { translateY: y - 10 * cycle.value }, { scale }]);
  const opacity = useDerivedValue(() => {
    const steam = scene.value.steam ?? 0;
    return Math.min(1, steam * 1.6) * Math.sin(Math.PI * cycle.value);
  });
  return (
    <Group transform={transform} opacity={opacity}>
      <Path path={WISP} style="stroke" strokeWidth={2.5} strokeCap="round" color={color} />
    </Group>
  );
}

export function Stream({ scene, inner, top, palette }: { scene: SharedValue<SceneState>; inner: InnerBox; top: number; palette: ScenePalette }) {
  const w = inner.right - inner.left;
  const p1 = useDerivedValue(() => vec(inner.left + (scene.value.stream?.x ?? 0.5) * w, top));
  const p2 = useDerivedValue(() => {
    const s = scene.value.stream;
    return vec(inner.left + (s?.x ?? 0.5) * w, s ? levelAt(inner, s.toY) : top);
  });
  const strokeWidth = useDerivedValue(() => Math.max(0, (scene.value.stream?.width ?? 0) * w));
  const opacity = useDerivedValue(() => (scene.value.stream && scene.value.stream.width > 0 ? 1 : 0));
  const color = useDerivedValue(() => liquidColor(palette, scene.value.stream?.liquid));
  return <Line p1={p1} p2={p2} strokeWidth={strokeWidth} strokeCap="round" style="stroke" color={color} opacity={opacity} />;
}

export function Drizzle({ scene, inner, color }: { scene: SharedValue<SceneState>; inner: InnerBox; color: string }) {
  const path = useMemo(() => {
    const left = inner.left + 10;
    const span = inner.right - inner.left - 20;
    const steps = 6;
    let d = `M${left} 0`;
    for (let i = 1; i <= steps; i++) d += ` L${left + (span * i) / steps} ${i % 2 === 1 ? 7 : 0}`;
    return d;
  }, [inner]);
  const transform = useDerivedValue(() => {
    const top = scene.value.layers[scene.value.layers.length - 1];
    return [{ translateY: (top ? levelAt(inner, top.to) : inner.bottom) + 3 }];
  });
  const end = useDerivedValue(() => scene.value.drizzle ?? 0);
  return (
    <Group transform={transform}>
      <Path path={path} start={0} end={end} style="stroke" strokeWidth={3.5} strokeCap="round" strokeJoin="round" color={color} />
    </Group>
  );
}

/** Sürahi ya da ısıtıcı: akışla birlikte belirir ve kaybolur. */
export function Source({ scene, path, color }: { scene: SharedValue<SceneState>; path: ReturnType<typeof svgPath>; color: string }) {
  const opacity = useDerivedValue(() => {
    const w = scene.value.stream?.width ?? 0;
    return w <= 0 ? 0 : Math.min(1, w / 0.01);
  });
  return <Path path={path} color={color} opacity={opacity} />;
}
