import { Canvas, Group, Picture } from "@shopify/react-native-skia";
import { memo, useCallback, useEffect, useMemo, type MutableRefObject } from "react";
import { View, type LayoutChangeEvent } from "react-native";
import { Easing, useAnimatedReaction, useDerivedValue, useSharedValue, withTiming, type SharedValue } from "react-native-reanimated";

import { useLang } from "@/i18n/LanguageProvider";
import { makeStyles, useTheme } from "@/theme/ThemeProvider";
import { useReduceMotion } from "./reducedMotion";
import { useSceneFonts } from "./SceneFonts";
import { useScenePlayback } from "./useScenePlayback";
import type { AnimationSpec } from "./types";
import { SCENE_H, SCENE_W } from "./vessels";
import { Counter, Ring } from "./scene/overlay";
import { artwork, draw } from "./scene/illustration";
import { frame, planScene, type Volumes } from "./measurements";

interface Props {
  known?: Volumes;
  spec: AnimationSpec;
  timerSec?: number;
  active: boolean;
  externalProgress?: number;
  /** Süreli adımda zamanlayıcının ham ilerlemesi (0..1); halka bunu izler, saniye yazısı bundan hesaplanır. */
  timerProgress?: SharedValue<number>;
  onReplayRef?: MutableRefObject<(() => void) | null>;
}

/** Halkanın zamanlayıcıyı izlerken geçiş süresi (saniye tikleri arası). */
const RING_FOLLOW_MS = 300;

export const SceneCanvas = memo(function SceneCanvas({
  spec,
  known,
  timerSec,
  active,
  externalProgress,
  timerProgress,
  onReplayRef,
}: Props) {
  const { t } = useLang();
  const { c } = useTheme();
  const styles = useStyles();
  const { number, unit, label } = useSceneFonts();
  const reduce = useReduceMotion();
  const plan = useMemo(() => planScene(spec, known), [spec, known]);
  const names = t.liquids;
  const assets = useMemo(() => artwork(c, plan, names, label), [c, plan, names, label]);
  const { progress, idleT, replay, isStatic } = useScenePlayback(spec, {
    active,
    externalProgress,
  });

  useEffect(() => {
    if (!onReplayRef) return;
    onReplayRef.current = replay;
    return () => {
      onReplayRef.current = null;
    };
  }, [onReplayRef, replay]);

  const picture = useDerivedValue(() => {
    // Azaltılmış harekette ilerleme zaten 1'dir; zamanlayıcı sahnesinde zamanlayıcıyı geçişsiz izler.
    const at = progress.get();
    return draw(assets, frame(plan, at), names, label, at, idleT.get());
  });
  const count = useDerivedValue(() => frame(plan, progress.get()).count);
  // Halka zamanlayıcıyı saniyede bir sıçramadan, kısa bir geçişle izler (azaltılmış harekette geçişsiz).
  const idleTimer = useSharedValue(0);
  const raw = timerProgress ?? idleTimer;
  const ring = useSharedValue(raw.get());
  useAnimatedReaction(
    () => raw.get(),
    (to) => {
      ring.set(reduce ? to : withTiming(to, { duration: RING_FOLLOW_MS, easing: Easing.linear }));
    },
  );

  // Kart genişliği onLayout ile (yalnızca yerleşim değişince) alınır; Canvas onSize
  // her karede measure() çağırır ve yerleşmemiş sayfalarda Reanimated uyarısı basar.
  const width = useSharedValue(0);
  const onLayout = useCallback(
    (e: LayoutChangeEvent) => {
      width.set(e.nativeEvent.layout.width);
    },
    [width],
  );
  const transform = useDerivedValue(() => [{ scale: width.get() / SCENE_W }]);

  return (
    <View
      style={styles.card}
      onLayout={onLayout}
      accessible
      accessibilityRole="image"
      accessibilityLabel={t.adim.scene}
      testID={isStatic ? "scene-static" : "scene"}
    >
      <Canvas style={styles.canvas}>
        <Group transform={transform}>
          <Picture picture={picture} />
          {plan.a !== "timer" && plan.unit && plan.p.amount !== undefined && (
            <Counter count={count} unit={plan.unit} numberFont={number} unitFont={unit} color={c.number} />
          )}
          {timerSec !== undefined && (
            <Ring
              progress={ring}
              textProgress={raw}
              seconds={timerSec}
              unit={t.units.seconds}
              font={label}
              track={c.scene.vessel}
              fill={c.number}
            />
          )}
        </Group>
      </Canvas>
    </View>
  );
});

const useStyles = makeStyles(({ c }) => ({
  card: {
    backgroundColor: c.surface,
    borderRadius: 20,
    overflow: "hidden",
    aspectRatio: SCENE_W / SCENE_H,
  },
  canvas: { flex: 1 },
}));
