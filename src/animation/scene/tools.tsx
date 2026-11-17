import { Circle, Group, Line, Path, Rect, RoundedRect, vec } from "@shopify/react-native-skia";
import { useMemo } from "react";
import { useDerivedValue, type SharedValue } from "react-native-reanimated";

import type { SceneState } from "../types";
import { PORTAFILTER_GROUNDS, TAMPER, TAMPER_X, levelAt, tamperY, type VesselGeometry } from "../vessels";
import { svgPath } from "./shared";

/** Kaşık: ağzın üstündeki eksen etrafında salınır. */
export function Spoon({ scene, v, color }: { scene: SharedValue<SceneState>; v: VesselGeometry; color: string }) {
  const pivotY = v.inner.top - 4;
  const reach = levelAt(v.inner, 0.22) - pivotY;
  const path = useMemo(
    () =>
      `M-2.5 -44 L2.5 -44 L2.5 ${reach - 12} L-2.5 ${reach - 12} Z ` +
      `M0 ${reach - 14} C7 ${reach - 14} 7 ${reach + 6} 0 ${reach + 6} C-7 ${reach + 6} -7 ${reach - 14} 0 ${reach - 14} Z`,
    [reach],
  );
  const transform = useDerivedValue(() => [{ translateX: v.inlet.x }, { translateY: pivotY }, { rotate: scene.value.spoon ?? 0 }]);
  return (
    <Group transform={transform}>
      <Path path={path} color={color} />
    </Group>
  );
}

/** French press / aeropress pistonu: süzgeç levhası, mil ve topuz. */
export function Plunger({ scene, v, color, wide }: { scene: SharedValue<SceneState>; v: VesselGeometry; color: string; wide: boolean }) {
  const { inner } = v;
  // piston dipteyken topuz kapağın hemen üstünde kalır
  const rod = levelAt(inner, 0.04) - (inner.top - 18);
  const plateY = useDerivedValue(() => {
    const p = scene.value.piston ?? 0;
    return levelAt(inner, 0.92 + (0.04 - 0.92) * p);
  });
  const rodY = useDerivedValue(() => plateY.value - rod);
  // aeropress: piston haznenin tüm genişliğini doldurur
  const rodW = wide ? inner.right - inner.left : 4;
  const rodX = v.inlet.x - rodW / 2;
  return (
    <Group color={color}>
      <Rect x={inner.left} y={plateY} width={inner.right - inner.left} height={wide ? 8 : 5} />
      <Rect x={rodX} y={rodY} width={rodW} height={rod} />
      {wide ? (
        <Rect x={rodX - 8} y={rodY} width={rodW + 16} height={6} />
      ) : (
        <Circle cx={v.inlet.x} cy={rodY} r={7} />
      )}
    </Group>
  );
}

/**
 * Makinede tamp: toz fincanda değil portafiltrededir; tamper pistonla iner.
 * Tamper `textMuted` (metal): makinenin başlığı `vessel` tonunda, aynı tonla görünmezdi.
 */
export function Tamp({ scene, grounds, color }: { scene: SharedValue<SceneState>; grounds: string; color: string }) {
  const puck = useMemo(() => svgPath(PORTAFILTER_GROUNDS), []);
  const tamper = useMemo(() => svgPath(TAMPER), []);
  const transform = useDerivedValue(() => [{ translateX: TAMPER_X }, { translateY: tamperY(scene.value.piston ?? 0) }]);
  return (
    <Group>
      <Path path={puck} color={grounds} />
      <Path path={tamper} color={color} transform={transform} />
    </Group>
  );
}

/** El değirmeninin kolu: yandan bakışta dönüş, kolun boyunun kısalıp uzaması. */
export function Crank({ scene, v, color }: { scene: SharedValue<SceneState>; v: VesselGeometry; color: string }) {
  const y = 72;
  const end = useDerivedValue(() => vec(v.inlet.x + 50 * Math.cos(scene.value.spin ?? 0), y));
  const knobX = useDerivedValue(() => end.value.x - 5);
  return (
    <Group color={color}>
      <Line p1={vec(v.inlet.x, y)} p2={end} strokeWidth={7} strokeCap="round" style="stroke" />
      <RoundedRect x={knobX} y={y - 22} width={10} height={24} r={5} />
    </Group>
  );
}

/** Blender bıçağı: haznenin dibinde, yan bakışta dönüşle kısalıp uzayan kanat ve göbek. */
export function Blades({ scene, v, color }: { scene: SharedValue<SceneState>; v: VesselGeometry; color: string }) {
  const y = levelAt(v.inner, 0.06);
  const reach = (v.inner.right - v.inner.left) * 0.3;
  const p1 = useDerivedValue(() => vec(v.inlet.x - reach * Math.cos(scene.value.spin ?? 0), y - 4));
  const p2 = useDerivedValue(() => vec(v.inlet.x + reach * Math.cos(scene.value.spin ?? 0), y + 4));
  return (
    <Group color={color}>
      <Line p1={p1} p2={p2} strokeWidth={5} strokeCap="round" style="stroke" />
      <Circle cx={v.inlet.x} cy={y} r={5} />
    </Group>
  );
}

/** Çırpma teli: kabın içine inen sap ve dönüşle yan bakışta daralıp genişleyen tel halkası. */
export function Whisk({ scene, v, color }: { scene: SharedValue<SceneState>; v: VesselGeometry; color: string }) {
  const top = v.inner.top - 40;
  const tip = levelAt(v.inner, 0.18);
  const neck = tip - 34;
  const w = (v.inner.right - v.inner.left) * 0.22;
  // Halka sabit çizilir (x = 0 ekseninde); dönüş yatay ölçekle gösterilir.
  const loop = useMemo(
    () => svgPath(`M0 ${neck} C${-w} ${neck + 8} ${-w} ${tip} 0 ${tip} C${w} ${tip} ${w} ${neck + 8} 0 ${neck} Z`),
    [neck, tip, w],
  );
  const transform = useDerivedValue(() => [
    { translateX: v.inlet.x },
    { scaleX: 0.15 + 0.85 * Math.abs(Math.cos(scene.value.spin ?? 0)) },
  ]);
  return (
    <Group color={color}>
      <Rect x={v.inlet.x - 3} y={top} width={6} height={neck - top} />
      <Group transform={transform}>
        <Path path={loop} style="stroke" strokeWidth={3} />
      </Group>
    </Group>
  );
}

/** Sıkacak ya da ezici: kabın üstünde inip kalkan sap ve topuz (`piston`). */
export function Squeezer({ scene, v, color }: { scene: SharedValue<SceneState>; v: VesselGeometry; color: string }) {
  const reach = 26;
  const y = useDerivedValue(() => v.inner.top - 44 + reach * (scene.value.piston ?? 0));
  const knobY = useDerivedValue(() => y.value + 34);
  return (
    <Group color={color}>
      <Rect x={v.inlet.x - 4} y={y} width={8} height={34} />
      <Circle cx={v.inlet.x} cy={knobY} r={9} />
    </Group>
  );
}
