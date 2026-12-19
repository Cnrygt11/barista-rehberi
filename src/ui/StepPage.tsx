import { Ionicons } from "@expo/vector-icons";
import { memo, useEffect, useRef } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useSharedValue } from "react-native-reanimated";

import type { Volumes } from "@/animation/measurements";
import { SceneCanvas } from "@/animation/SceneCanvas";
import { SCENE_H, SCENE_W } from "@/animation/vessels";
import { useReduceMotion } from "@/animation/reducedMotion";
import type { Step } from "@/content/types";
import { pause, remainingMs, reset, resume, start, type TimerState } from "@/domain/timer";
import { useLang } from "@/i18n/LanguageProvider";
import { format } from "@/strings/format";
import { makeStyles, useTheme } from "@/theme/ThemeProvider";
import { TimerBlock } from "@/ui/TimerBlock";
import { spacing } from "@/ui/theme";

interface StepPageProps {
  step: Step;
  known?: Volumes;
  number: number;
  total: number;
  active: boolean;
  /** Sahne yalnızca görünen sayfada ve komşularında çizilir; uzaktakinde aynı boyda yer tutucu durur. */
  renderScene: boolean;
  timer?: TimerState;
  /**
   * Yalnızca sayaç çalışırken verilir: zamanlayıcısız ya da sayacı durmuş sayfa tikte yeniden
   * çizilmez. Durmuş sayacın kalan süresi saate bağlı değildir.
   */
  now?: number;
  onTimer: (change: (s: TimerState, now: number) => TimerState) => void;
}

/** Tek adım: sahne, iri adım numarası, talimat, ipucu ve zamanlayıcı. */
export const StepPage = memo(function StepPage({ step, known, number, total, active, renderScene, timer, now, onTimer }: StepPageProps) {
  const { t, loc } = useLang();
  const { c } = useTheme();
  const styles = useStyles();
  const reduce = useReduceMotion();
  const replayRef = useRef<(() => void) | null>(null);

  // Süreli her adımda halka zamanlayıcıyı izler (timer sahnesinde sahne de); başlamadıysa 0.
  // `now` yoksa sayaç durmuştur; remainingMs saate bakmaz.
  const clockNow = now ?? 0;
  const followsTimer = timer !== undefined;
  const externalProgress = followsTimer ? 1 - remainingMs(timer, clockNow) / timer.totalMs : undefined;
  // Halka paylaşılan değerle ilerler: saat tiki yalnızca timer sahnesini yeniden çizer (sahnesi zamanlayıcıyı izler).
  const timerProgress = useSharedValue(externalProgress ?? 0);
  useEffect(() => {
    timerProgress.set(externalProgress ?? 0);
  }, [externalProgress, timerProgress]);
  // Statik, zamanlayıcıyı izleyen ya da durağan (sayaçsız timer) sahnede tekrar oynatılacak bir şey yok.
  const canReplay = !reduce && step.animation.type !== "timer";

  return (
    <ScrollView contentContainerStyle={styles.pageContent}>
      <View>
        {renderScene ? (
          <SceneCanvas
            spec={step.animation}
            known={known}
            timerSec={step.timerSec}
            active={active}
            externalProgress={step.animation.type === "timer" ? externalProgress : undefined}
            timerProgress={timerProgress}
            onReplayRef={replayRef}
          />
        ) : (
          <View
            testID="scene-placeholder"
            style={styles.placeholder}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
          />
        )}
        {renderScene && canReplay && (
          <Pressable
            onPress={() => replayRef.current?.()}
            accessibilityRole="button"
            accessibilityLabel={t.adim.replay}
            android_ripple={{ color: c.track }}
            style={({ pressed }) => [styles.circle, styles.replay, pressed && styles.pressed]}
          >
            <Ionicons name="refresh" size={22} color={c.text} />
          </Pressable>
        )}
      </View>

      <View style={styles.stepNo} accessible accessibilityLabel={format(t.adim.stepOf, { n: number, total })}>
        <Text style={styles.stepNumber}>{number}</Text>
        <Text style={styles.stepTotal}>/ {total}</Text>
      </View>

      <Text style={styles.instruction}>{loc(step.text)}</Text>

      {step.tip && (
        <View style={styles.tip} accessible accessibilityLabel={`${t.adim.tip}: ${loc(step.tip)}`}>
          <Ionicons name="bulb-outline" size={20} color={c.textMuted} />
          <Text style={styles.tipText}>{loc(step.tip)}</Text>
        </View>
      )}

      {timer && (
        <TimerBlock
          state={timer}
          now={clockNow}
          onStart={() => onTimer(start)}
          onPause={() => onTimer(pause)}
          onResume={() => onTimer(resume)}
          onReset={() => onTimer(reset)}
        />
      )}
    </ScrollView>
  );
});

const useStyles = makeStyles(({ c, type }) => ({
  pageContent: { gap: spacing.md, padding: spacing.md, paddingBottom: spacing.lg },
  // sahne kartı surface; buton ondan bg ile ayrışır
  circle: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 22,
    overflow: "hidden",
  },
  // SceneCanvas kartıyla aynı ölçü, köşe ve zemin: sayfa düzeni değişmez
  placeholder: { backgroundColor: c.surface, borderRadius: 20, aspectRatio: SCENE_W / SCENE_H },
  replay: { position: "absolute", right: spacing.sm, bottom: spacing.sm, backgroundColor: c.bg },
  stepNo: { flexDirection: "row", alignItems: "baseline", gap: spacing.xs, marginTop: spacing.sm },
  stepNumber: { ...type.numberSmall, color: c.number },
  stepTotal: { ...type.label, color: c.textMuted },
  instruction: { ...type.bodyLarge, color: c.text },
  tip: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: 16,
    backgroundColor: c.surface,
  },
  tipText: { ...type.body, color: c.textMuted, flex: 1 },
  pressed: { opacity: 0.85 },
}));
