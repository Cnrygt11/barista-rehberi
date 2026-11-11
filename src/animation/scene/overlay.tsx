import { Circle, Group, Path, Text, type SkFont } from "@shopify/react-native-skia";
import { useMemo } from "react";
import { useDerivedValue, type SharedValue } from "react-native-reanimated";

import type { SceneState } from "../types";
import { RING_R, SCENE_W } from "../vessels";

const COUNTER_RIGHT = SCENE_W - 14;
const UNIT_BASELINE = 66;
const NUMBER_BASELINE = 120;

/** Zamanlayıcı halkası: kabın üstünde (yer yoksa sayacın üstünde), geçen süre kadar dolu. */
export function Ring({ scene, at, track, fill }: { scene: SharedValue<SceneState>; at: { x: number; y: number }; track: string; fill: string }) {
  const { x, y } = at;
  const arc = useMemo(
    () => `M${x} ${y - RING_R} A${RING_R} ${RING_R} 0 1 1 ${x} ${y + RING_R} A${RING_R} ${RING_R} 0 1 1 ${x} ${y - RING_R}`,
    [x, y],
  );
  const end = useDerivedValue(() => scene.value.ring ?? 0);
  return (
    <Group>
      <Circle cx={x} cy={y} r={RING_R} style="stroke" strokeWidth={5} color={track} opacity={0.3} />
      <Path path={arc} start={0} end={end} style="stroke" strokeWidth={5} strokeCap="round" color={fill} />
    </Group>
  );
}

export function Counter({ scene, unit, numberFont, unitFont, color }: { scene: SharedValue<SceneState>; unit: string; numberFont: SkFont; unitFont: SkFont; color: string }) {
  const text = useDerivedValue(() => (scene.value.counter ? String(scene.value.counter.value) : ""));
  // rakam sağa hizalı: genişlik her karede ölçülür
  const x = useDerivedValue(() => COUNTER_RIGHT - numberFont.getTextWidth(text.value));
  const unitX = useMemo(() => COUNTER_RIGHT - unitFont.getTextWidth(unit), [unitFont, unit]);
  return (
    <Group color={color}>
      <Text x={unitX} y={UNIT_BASELINE} text={unit} font={unitFont} />
      <Text x={x} y={NUMBER_BASELINE} text={text} font={numberFont} />
    </Group>
  );
}
