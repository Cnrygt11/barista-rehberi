import { Canvas, Group, Line, Path, vec } from "@shopify/react-native-skia";
import { memo, useCallback, useEffect, useMemo, type MutableRefObject } from "react";
import { View, type LayoutChangeEvent } from "react-native";
import { useDerivedValue, useSharedValue } from "react-native-reanimated";

import { useLang } from "@/i18n/LanguageProvider";
import { makeStyles, useTheme } from "@/theme/ThemeProvider";
import { useSceneFonts } from "./SceneFonts";
import { composeScene, useScenePlayback } from "./useScenePlayback";
import type { AnimationSpec } from "./types";
import { hasCubes, sceneAt } from "./timelines";
import { counterUnit } from "./timelines/helpers";
import { SCENE_H, SCENE_W, levelAt, streamSource, vesselOf } from "./vessels";
import { Counter, Ring } from "./scene/overlay";
import { BandSlot, LabelSlot, LayerSlot, labelLayout } from "./scene/layers";
import { Cube, DOTS, Dot, Drizzle, Source, Stream, WISPS, Wisp } from "./scene/effects";
import { Blades, Crank, Plunger, Spoon, Squeezer, Tamp, Whisk } from "./scene/tools";
import { svgPath } from "./scene/shared";

interface Props {
  spec: AnimationSpec;
  timerSec?: number;
  active: boolean;
  externalProgress?: number;
  onReplayRef?: MutableRefObject<(() => void) | null>;
}

/** Aynı anda en fazla bu kadar katman çizilir (base + üst). */
const MAX_LAYERS = 5;
const MAX_CUBES = 4;

/**
 * Adımın "ölçü fişi" sahnesi: düz renkli kesit, ölçek, sayaç ve katman adları.
 * memo: zamanlayıcı tikinde prop'ları değişmeyen sahne yeniden çizilmez.
 */
export const SceneCanvas = memo(function SceneCanvas({ spec, timerSec, active, externalProgress, onReplayRef }: Props) {
  const { t } = useLang();
  const { c } = useTheme();
  const styles = useStyles();
  const palette = c.scene;
  const v = vesselOf(spec.vessel);
  const { inner } = v;
  const ctx = useMemo(() => ({ timerSec }), [timerSec]);
  const { progress, idleT, replay, isStatic } = useScenePlayback(spec, { active, externalProgress });
  // Sayfa aktifliğine bağlı değil: sayfa geçişinde sahne hesabı yeniden kurulmaz (saat hook'ta).
  const looping = !isStatic && externalProgress === undefined;

  useEffect(() => {
    if (!onReplayRef) return;
    onReplayRef.current = replay;
    return () => {
      onReplayRef.current = null;
    };
  }, [onReplayRef, replay]);

  const scene = useDerivedValue(() => composeScene(spec, progress.get(), idleT.get(), ctx, looping));

  const labels = useDerivedValue(() => labelLayout(scene.value, inner));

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
  // Çalkalamada kabın tamamı dibinin ortası etrafında salınır (ölçek ve sayaç yerinde kalır).
  const tilt = useDerivedValue(() => [{ rotate: scene.value.tilt ?? 0 }]);
  const tiltOrigin = useMemo(() => vec(v.inlet.x, inner.bottom), [v, inner]);

  const body = useMemo(() => svgPath(v.body), [v]);
  const interior = useMemo(() => svgPath(v.interior), [v]);
  const cover = useMemo(() => (v.cover ? svgPath(v.cover) : null), [v]);
  // Kapak yalnızca çalkalarken takılı (dökerken ağız açık).
  const lid = useMemo(() => (spec.type === "shake" && v.lid ? svgPath(v.lid) : null), [spec.type, v]);

  const { number: numberFont, unit: unitFont, label: labelFont } = useSceneFonts();

  // Yapı (sayaç var mı, hangi süsler) spec'ten bir kez çıkar; değerler karede türetilir.
  const hasCounter = useMemo(() => sceneAt(spec, 1, ctx).counter !== undefined, [spec, ctx]);
  // Buz küpleri: buz adımı ve tabanında buz olan sahneler (buz sıvı bandı gibi çizilmez).
  const withCubes = useMemo(() => hasCubes(spec, ctx), [spec, ctx]);
  const unitKey = counterUnit(spec);
  const unit = unitKey === "s" ? t.units.seconds : unitKey ?? "";
  const drizzleLiquid = spec.type === "drizzle" ? spec.params.liquid : undefined;
  const ticks = useMemo(
    () => Array.from({ length: 9 }, (_, i) => ({ y: levelAt(inner, i / 8), len: i % 2 === 0 ? 12 : 6 })),
    [inner],
  );
  // akış kaynağın ağzından gelir: makine başlığı, sürahi ya da ısıtıcı
  const source = useMemo(() => streamSource(spec.type, v), [spec.type, v]);
  const sourceShape = useMemo(() => (source?.shape ? svgPath(source.shape) : null), [source]);
  const streamTop = source?.spout.y ?? inner.top;
  const slots = Array.from({ length: MAX_LAYERS }, (_, i) => i);
  // makinede tamp: fincan boş kalır, toz portafiltrede çizilir
  const tamp = spec.type === "press" && v.accessory === "machineHead";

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
          <Group transform={tilt} origin={tiltOrigin}>
            <Path path={body} color={palette.vessel} />

            {!tamp && (
              <Group clip={interior}>
                {slots.map((i) => (
                  <LayerSlot key={i} scene={scene} index={i} inner={inner} palette={palette} />
                ))}
                {slots.slice(0, -1).map((i) => (
                  <BandSlot key={i} scene={scene} index={i} inner={inner} palette={palette} />
                ))}
                {DOTS.map((d, i) => (
                  <Dot key={i} scene={scene} inner={inner} color={palette.vessel} {...d} />
                ))}
                {drizzleLiquid && <Drizzle scene={scene} inner={inner} color={palette[drizzleLiquid]} />}
                {withCubes &&
                  Array.from({ length: MAX_CUBES }, (_, i) => (
                    <Cube key={i} scene={scene} index={i} inner={inner} color={palette.ice} />
                  ))}
              </Group>
            )}

            {v.accessory === "plunger" && (
              <Plunger scene={scene} v={v} color={palette.vessel} wide={spec.vessel === "aeropress"} />
            )}
            {/* akış kapak ve bileziklerin arkasından geçer */}
            <Stream scene={scene} inner={inner} top={streamTop} palette={palette} />
            {cover && <Path path={cover} color={palette.vessel} />}
            {lid && <Path path={lid} color={palette.vessel} />}
            {v.accessory === "blades" && <Blades scene={scene} v={v} color={c.textMuted} />}
          </Group>
          {tamp && <Tamp scene={scene} grounds={palette.grounds} color={c.textMuted} />}
          {v.accessory === "grinderCrank" && <Crank scene={scene} v={v} color={palette.vessel} />}
          {sourceShape && <Source scene={scene} path={sourceShape} color={palette.vessel} />}
          {spec.type === "stir" && <Spoon scene={scene} v={v} color={c.textMuted} />}
          {spec.type === "whisk" && <Whisk scene={scene} v={v} color={c.textMuted} />}
          {spec.type === "squeeze" && <Squeezer scene={scene} v={v} color={c.textMuted} />}
          {WISPS.map((w, i) => (
            <Wisp
              key={i}
              scene={scene}
              idleT={idleT}
              x={v.inlet.x + w.dx}
              y={inner.top - 8}
              phase={w.phase}
              scale={w.scale}
              color={c.textMuted}
            />
          ))}

          {ticks.map((tk, i) => (
            <Line
              key={i}
              p1={vec(v.scaleX - tk.len, tk.y)}
              p2={vec(v.scaleX, tk.y)}
              strokeWidth={1.5}
              strokeCap="round"
              style="stroke"
              color={c.textMuted}
            />
          ))}
          {!tamp &&
            slots.map((i) => (
              <LabelSlot
                key={i}
                layout={labels}
                scene={scene}
                index={i}
                font={labelFont}
                color={c.textMuted}
                names={t.liquids}
              />
            ))}

          {hasCounter && <Counter scene={scene} unit={unit} numberFont={numberFont} unitFont={unitFont} color={c.number} />}
          {spec.type === "timer" && timerSec !== undefined && (
            <Ring scene={scene} at={v.ring} track={c.textMuted} fill={c.number} />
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
