import { BigShouldersDisplay_700Bold, BigShouldersDisplay_900Black } from "@expo-google-fonts/big-shoulders-display";
import { InstrumentSans_500Medium } from "@expo-google-fonts/instrument-sans";
import {
  Canvas,
  Circle,
  Group,
  Line,
  LinearGradient,
  Path,
  Rect,
  RoundedRect,
  Skia,
  Text,
  matchFont,
  useFont,
  vec,
  type SkFont,
} from "@shopify/react-native-skia";
import { memo, useCallback, useEffect, useMemo, type MutableRefObject } from "react";
import { View, type LayoutChangeEvent } from "react-native";
import { useDerivedValue, useSharedValue, type SharedValue } from "react-native-reanimated";

import { useLang } from "@/i18n/LanguageProvider";
import { makeStyles, useTheme } from "@/theme/ThemeProvider";
import type { Palette } from "@/theme/palette";
import { TYPE } from "@/theme/typography";
import { composeScene, useScenePlayback } from "./useScenePlayback";
import { COUNTER_UNIT } from "./types";
import type { AnimationSpec, LiquidId, SceneState } from "./types";
import { sceneAt } from "./timelines";
import {
  PORTAFILTER_GROUNDS,
  RING_R,
  SCENE_H,
  SCENE_W,
  TAMPER,
  TAMPER_X,
  blendBand,
  levelAt,
  streamSource,
  tamperY,
  vesselOf,
  type InnerBox,
  type VesselGeometry,
} from "./vessels";

type ScenePalette = Palette["scene"];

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
/** Katman adı bu kalınlığın üstünde görünür (iç yüksekliğe oranla). */
const LABEL_MIN = 0.06;
const LABEL_X = 10;
const COUNTER_RIGHT = SCENE_W - 14;
const UNIT_BASELINE = 66;
const NUMBER_BASELINE = 120;
/** Komşu katman adları arasındaki en küçük satır aralığı. */
const LABEL_GAP = 14;

// ---------------------------------------------------------------------------

function liquidColor(palette: ScenePalette, liquid: string | undefined): string {
  "worklet";
  return liquid !== undefined && Object.prototype.hasOwnProperty.call(palette, liquid)
    ? palette[liquid as LiquidId]
    : "transparent";
}

/** Bir katmanın düz renkli bandı; üstündeki katmanın altına hafifçe uzar (dikiş görünmesin). */
function LayerSlot({ scene, index, inner, palette }: SlotProps) {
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
function BandSlot({ scene, index, inner, palette }: SlotProps) {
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
function LabelSlot({ layout, scene, index, font, color, names }: { layout: SharedValue<{ y: number; alpha: number }[]>; scene: SharedValue<SceneState>; index: number; font: SkFont | null; color: string; names: Record<LiquidId, string> }) {
  const text = useDerivedValue(() => {
    const l = scene.value.layers[index];
    return l ? names[l.liquid] ?? "" : "";
  });
  const y = useDerivedValue(() => layout.value[index]?.y ?? 0);
  const opacity = useDerivedValue(() => layout.value[index]?.alpha ?? 0);
  return <Text x={LABEL_X} y={y} text={text} font={font} color={color} opacity={opacity} />;
}

interface SlotProps {
  scene: SharedValue<SceneState>;
  index: number;
  inner: InnerBox;
  palette: ScenePalette;
}

// Köpük dokusu ve kabarcıklar: iç genişliğe göre x, yüzeyden derinlik (px).
const DOTS = [
  { fx: 0.14, dy: 4, r: 1.8 },
  { fx: 0.3, dy: 9, r: 2.4 },
  { fx: 0.46, dy: 3.5, r: 1.6 },
  { fx: 0.58, dy: 11, r: 2 },
  { fx: 0.72, dy: 5, r: 2.6 },
  { fx: 0.86, dy: 10, r: 1.7 },
  { fx: 0.38, dy: 15, r: 1.5 },
];

function Dot({ scene, inner, color, fx, dy, r }: { scene: SharedValue<SceneState>; inner: InnerBox; color: string; fx: number; dy: number; r: number }) {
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
function Cube({ scene, index, inner, color }: { scene: SharedValue<SceneState>; index: number; inner: InnerBox; color: string }) {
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

// ---------------------------------------------------------------------------

/** Buhar kıvrımı (yerel koordinat: dipte 0, yukarı doğru eksi). */
const WISP = "M0 0 C-7 -6 7 -12 0 -18 C-7 -24 7 -30 0 -36";
const WISPS = [
  { dx: -18, phase: 0.15, scale: 0.8 },
  { dx: 0, phase: 0.5, scale: 1 },
  { dx: 18, phase: 0.85, scale: 0.75 },
];

function Wisp({ scene, idleT, x, y, phase, scale, color }: { scene: SharedValue<SceneState>; idleT: SharedValue<number>; x: number; y: number; phase: number; scale: number; color: string }) {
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

function Stream({ scene, inner, top, palette }: { scene: SharedValue<SceneState>; inner: InnerBox; top: number; palette: ScenePalette }) {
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

/** Kaşık: ağzın üstündeki eksen etrafında salınır. */
function Spoon({ scene, v, color }: { scene: SharedValue<SceneState>; v: VesselGeometry; color: string }) {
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

function Drizzle({ scene, inner, color }: { scene: SharedValue<SceneState>; inner: InnerBox; color: string }) {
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

/** French press / aeropress pistonu: süzgeç levhası, mil ve topuz. */
function Plunger({ scene, v, color, wide }: { scene: SharedValue<SceneState>; v: VesselGeometry; color: string; wide: boolean }) {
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
function Tamp({ scene, grounds, color }: { scene: SharedValue<SceneState>; grounds: string; color: string }) {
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
function Crank({ scene, v, color }: { scene: SharedValue<SceneState>; v: VesselGeometry; color: string }) {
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

/** Zamanlayıcı halkası: kabın üstünde (yer yoksa sayacın üstünde), geçen süre kadar dolu. */
function Ring({ scene, at, track, fill }: { scene: SharedValue<SceneState>; at: { x: number; y: number }; track: string; fill: string }) {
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

/** Sürahi ya da ısıtıcı: akışla birlikte belirir ve kaybolur. */
function Source({ scene, path, color }: { scene: SharedValue<SceneState>; path: ReturnType<typeof svgPath>; color: string }) {
  const opacity = useDerivedValue(() => {
    const w = scene.value.stream?.width ?? 0;
    return w <= 0 ? 0 : Math.min(1, w / 0.01);
  });
  return <Path path={path} color={color} opacity={opacity} />;
}

function Counter({ scene, unit, numberFont, unitFont, color }: { scene: SharedValue<SceneState>; unit: string; numberFont: SkFont; unitFont: SkFont; color: string }) {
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

// ---------------------------------------------------------------------------

function svgPath(d: string) {
  return Skia.Path.MakeFromSVGString(d) ?? d;
}

/** Font yüklenemezse (ya da yüklenene kadar) sistem yazı tipi. */
function useSceneFont(source: number, size: number, weight: "bold" | "500"): SkFont {
  const loaded = useFont(source, size);
  const fallback = useMemo(() => matchFont({ fontSize: size, fontWeight: weight }), [size, weight]);
  return loaded ?? fallback;
}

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
  const looping = !isStatic && externalProgress === undefined;

  useEffect(() => {
    if (!onReplayRef) return;
    onReplayRef.current = replay;
    return () => {
      onReplayRef.current = null;
    };
  }, [onReplayRef, replay]);

  const scene = useDerivedValue(() => composeScene(spec, progress.value, idleT.value, ctx, looping));

  const labels = useDerivedValue(() => labelLayout(scene.value, inner));

  // Kart genişliği onLayout ile (yalnızca yerleşim değişince) alınır; Canvas onSize
  // her karede measure() çağırır ve yerleşmemiş sayfalarda Reanimated uyarısı basar.
  const width = useSharedValue(0);
  const onLayout = useCallback(
    (e: LayoutChangeEvent) => {
      width.value = e.nativeEvent.layout.width;
    },
    [width],
  );
  const transform = useDerivedValue(() => [{ scale: width.value / SCENE_W }]);

  const body = useMemo(() => svgPath(v.body), [v]);
  const interior = useMemo(() => svgPath(v.interior), [v]);
  const cover = useMemo(() => (v.cover ? svgPath(v.cover) : null), [v]);

  const numberFont = useSceneFont(BigShouldersDisplay_900Black, TYPE.hero.fontSize, "bold");
  const unitFont = useSceneFont(BigShouldersDisplay_700Bold, TYPE.unit.fontSize, "bold");
  const labelFont = useSceneFont(InstrumentSans_500Medium, TYPE.caption.fontSize, "500");

  // Yapı (sayaç var mı, hangi süsler) spec'ten bir kez çıkar; değerler karede türetilir.
  const hasCounter = useMemo(() => sceneAt(spec, 1, ctx).counter !== undefined, [spec, ctx]);
  const unitKey = COUNTER_UNIT[spec.type as keyof typeof COUNTER_UNIT];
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
              {spec.type === "ice" &&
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
          {tamp && <Tamp scene={scene} grounds={palette.grounds} color={c.textMuted} />}
          {v.accessory === "grinderCrank" && <Crank scene={scene} v={v} color={palette.vessel} />}
          {sourceShape && <Source scene={scene} path={sourceShape} color={palette.vessel} />}
          {spec.type === "stir" && <Spoon scene={scene} v={v} color={c.textMuted} />}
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
          {spec.type === "timer" && (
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
