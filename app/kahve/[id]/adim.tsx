import { Ionicons } from "@expo/vector-icons";
import { useKeepAwake } from "expo-keep-awake";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { AppState, Pressable, ScrollView, Text, View } from "react-native";
import PagerView from "react-native-pager-view";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { SceneCanvas } from "@/animation/SceneCanvas";
import { useReduceMotion } from "@/animation/reducedMotion";
import type { AnimationSpec } from "@/animation/types";
import { getRecipe } from "@/content/recipes";
import type { Step } from "@/content/types";
import {
  createTimer,
  earliestOtherTimer,
  pause,
  remainingMs,
  reset,
  resume,
  start,
  tick,
  type TimerState,
} from "@/domain/timer";
import { alertTimerDone } from "@/feedback/alert";
import { useLang } from "@/i18n/LanguageProvider";
import { format } from "@/strings/format";
import { makeStyles, useTheme } from "@/theme/ThemeProvider";
import { StepProgress } from "@/ui/StepProgress";
import { TimerBlock } from "@/ui/TimerBlock";
import { TimerChip } from "@/ui/TimerChip";
import { spacing } from "@/ui/theme";

/** Çalışan zamanlayıcı varken saatin ilerleme aralığı. */
const TICK_MS = 250;

/** Kapanış sahnesi: fincanda latte katmanları, hafif buhar. */
const CLOSING_SCENE: AnimationSpec = {
  type: "steam",
  vessel: "cup",
  params: { base: ["espresso", "milk", "foam"] },
};

type Timers = Record<number, TimerState>;
interface Clock {
  timers: Timers;
  /** Zamanlayıcının bittiği an (hapta 3 sn "Bitti" için). */
  doneAt: Record<number, number>;
  now: number;
}

function initialTimers(steps: readonly Step[]): Timers {
  const timers: Timers = {};
  steps.forEach((step, i) => {
    if (step.timerSec !== undefined) timers[i] = createTimer(step.timerSec);
  });
  return timers;
}

/**
 * Adımların zamanlayıcıları. Saat yalnızca çalışan zamanlayıcı ya da "Bitti"
 * hapı varken ilerler. Uyarı yalnızca bitiş ön planda görüldüğünde verilir;
 * ön plana dönüşteki ilk tik uyarısızdır (süre arka planda dolmuştur).
 */
function useStepTimers(steps: readonly Step[], visibleIndex: number) {
  const [clock, setClock] = useState<Clock>(() => ({
    timers: initialTimers(steps),
    doneAt: {},
    now: Date.now(),
  }));
  // Aynı karede gelen iki tik bitişi iki kez görmesin: son durum ref'te.
  const clockRef = useRef(clock);
  const commit = useCallback((next: Clock) => {
    clockRef.current = next;
    setClock(next);
  }, []);

  const advance = useCallback(
    (canAlert: boolean) => {
      const now = Date.now();
      const prev = clockRef.current;
      const timers = { ...prev.timers };
      const doneAt = { ...prev.doneAt };
      let finished = 0;
      for (const key of Object.keys(timers)) {
        const i = Number(key);
        const result = tick(timers[i], now);
        if (result.justFinished) {
          timers[i] = result.state;
          doneAt[i] = now;
          finished++;
        }
      }
      commit({ timers, doneAt, now });
      if (canAlert && AppState.currentState === "active") {
        for (let n = 0; n < finished; n++) void alertTimerDone();
      }
    },
    [commit],
  );

  const update = useCallback(
    (index: number, change: (s: TimerState, now: number) => TimerState) => {
      const now = Date.now();
      const prev = clockRef.current;
      const current = prev.timers[index];
      if (!current) return;
      commit({ ...prev, timers: { ...prev.timers, [index]: change(current, now) }, now });
    },
    [commit],
  );

  // Adım Modu'ndan çıkış (kapanış): zamanlayıcılar kapanır, saat durur.
  const stopAll = useCallback(() => {
    commit({ timers: {}, doneAt: {}, now: Date.now() });
  }, [commit]);

  const chip = earliestOtherTimer(clock.timers, visibleIndex, clock.now, clock.doneAt);
  const running = Object.values(clock.timers).some((s) => s.status === "running");
  const ticking = running || chip !== null;

  useEffect(() => {
    if (!ticking) return;
    const handle = setInterval(() => advance(true), TICK_MS);
    return () => clearInterval(handle);
  }, [ticking, advance]);

  useEffect(() => {
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active") advance(false);
    });
    return () => sub.remove();
  }, [advance]);

  return { clock, chip, update, stopAll };
}

export default function AdimScreen() {
  const { t, loc } = useLang();
  const { c } = useTheme();
  const styles = useStyles();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  useKeepAwake(undefined, { suppressDeactivateWarnings: true });

  const params = useLocalSearchParams<{ id: string; yontem?: string }>();
  const id = String(params.id);
  const recipe = getRecipe(id);
  const method =
    params.yontem === undefined
      ? recipe?.methods[0]
      : recipe?.methods.find((m) => m.id === String(params.yontem));
  const steps = method?.steps ?? [];

  const [index, setIndex] = useState(0);
  const [finished, setFinished] = useState(false);
  const pager = useRef<PagerView>(null);
  const { clock, chip, update, stopAll } = useStepTimers(steps, index);

  // Detay'a döner; derin linkle açıldıysa Detay'ı (kahve yoksa Keşfet'i) açar.
  const goBack = () => {
    if (router.canGoBack()) router.back();
    else if (recipe) router.replace({ pathname: "/kahve/[id]", params: { id } });
    else router.replace("/");
  };

  if (!recipe || !method) {
    return (
      <View style={[styles.notFound, { paddingTop: insets.top + spacing.lg }]}>
        <Text style={styles.notFoundText}>{t.detay.notFound}</Text>
        <Pill label={t.detay.back} onPress={goBack} primary />
      </View>
    );
  }

  if (finished) {
    return (
      <View
        testID="adim-bitis"
        style={[styles.closing, { paddingTop: insets.top + spacing.lg, paddingBottom: insets.bottom + spacing.lg }]}
      >
        <View style={styles.closingScene}>
          <SceneCanvas spec={CLOSING_SCENE} active />
        </View>
        <View style={styles.closingText}>
          <Text style={styles.closingTitle}>{t.bitis.title}</Text>
          <Text style={styles.closingName}>{loc(recipe.name)}</Text>
        </View>
        <Pill label={t.bitis.back} onPress={goBack} primary />
      </View>
    );
  }

  const goTo = (i: number) => {
    setIndex(i);
    pager.current?.setPage(i);
  };
  const last = index === steps.length - 1;

  return (
    <View style={[styles.screen, { paddingTop: insets.top + spacing.sm }]}>
      <View style={styles.topBar}>
        <Pressable
          onPress={goBack}
          accessibilityRole="button"
          accessibilityLabel={t.adim.close}
          android_ripple={{ color: c.track }}
          style={({ pressed }) => [styles.circle, styles.closeButton, pressed && styles.pressed]}
        >
          <Ionicons name="close" size={24} color={c.text} />
        </Pressable>
        <View style={styles.progress}>
          <StepProgress count={steps.length} index={index} />
        </View>
        {chip && (
          <TimerChip remainingMs={chip.remainingMs} done={chip.done} onPress={() => goTo(chip.index)} />
        )}
      </View>

      <PagerView
        ref={pager}
        style={styles.pager}
        initialPage={0}
        onPageSelected={(e) => setIndex(e.nativeEvent.position)}
      >
        {steps.map((step, i) => (
          <View key={i} style={styles.page} collapsable={false}>
            <StepPage
              step={step}
              number={i + 1}
              total={steps.length}
              active={i === index}
              timer={clock.timers[i]}
              now={clock.now}
              onTimer={(change) => update(i, change)}
            />
          </View>
        ))}
      </PagerView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.md }]}>
        {index > 0 && <Pill label={t.adim.prev} onPress={() => goTo(index - 1)} />}
        <View style={styles.footerMain}>
          {last ? (
            <Pill
              label={t.adim.done}
              onPress={() => {
                stopAll();
                setFinished(true);
              }}
              primary
            />
          ) : (
            <Pill label={t.adim.next} onPress={() => goTo(index + 1)} primary />
          )}
        </View>
      </View>
    </View>
  );
}

interface StepPageProps {
  step: Step;
  number: number;
  total: number;
  active: boolean;
  timer: TimerState | undefined;
  now: number;
  onTimer(change: (s: TimerState, now: number) => TimerState): void;
}

/** Tek adım: sahne, iri adım numarası, talimat, ipucu ve zamanlayıcı. */
function StepPage({ step, number, total, active, timer, now, onTimer }: StepPageProps) {
  const { t, loc } = useLang();
  const { c } = useTheme();
  const styles = useStyles();
  const reduce = useReduceMotion();
  const replayRef = useRef<(() => void) | null>(null);

  // timer sahnesinin halkası zamanlayıcıyı izler; başlamadıysa 0.
  const followsTimer = step.animation.type === "timer" && timer !== undefined;
  const externalProgress = followsTimer ? 1 - remainingMs(timer, now) / timer.totalMs : undefined;
  // Statik ya da zamanlayıcıyı izleyen sahnede tekrar oynatılacak bir şey yok.
  const canReplay = !reduce && !followsTimer;

  return (
    <ScrollView contentContainerStyle={styles.pageContent}>
      <View>
        <SceneCanvas
          spec={step.animation}
          timerSec={step.timerSec}
          active={active}
          externalProgress={externalProgress}
          onReplayRef={replayRef}
        />
        {canReplay && (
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
          now={now}
          onStart={() => onTimer(start)}
          onPause={() => onTimer(pause)}
          onResume={() => onTimer(resume)}
          onReset={() => onTimer(reset)}
        />
      )}
    </ScrollView>
  );
}

/** Tam yuvarlak buton: birincil `selected`, ikincil `surface` zeminli. */
function Pill({ label, onPress, primary = false }: { label: string; onPress(): void; primary?: boolean }) {
  const { c } = useTheme();
  const styles = useStyles();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      android_ripple={{ color: primary ? c.textMuted : c.track }}
      style={({ pressed }) => [styles.pill, primary ? styles.pillPrimary : styles.pillSecondary, pressed && styles.pressed]}
    >
      <Text style={[styles.pillText, { color: primary ? c.onSelected : c.text }]}>{label}</Text>
    </Pressable>
  );
}

const useStyles = makeStyles(({ c, type }) => ({
  screen: { flex: 1, backgroundColor: c.bg },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    minHeight: 44,
    paddingHorizontal: spacing.md,
  },
  circle: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 22,
    overflow: "hidden",
  },
  closeButton: { backgroundColor: c.surface },
  progress: { flex: 1 },
  pager: { flex: 1 },
  page: { flex: 1 },
  pageContent: { gap: spacing.md, padding: spacing.md, paddingBottom: spacing.lg },
  // sahne kartı surface; buton ondan bg ile ayrışır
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
  footer: { flexDirection: "row", gap: spacing.sm, paddingHorizontal: spacing.md, paddingTop: spacing.sm },
  footerMain: { flex: 1 },
  pill: {
    minHeight: 48,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: spacing.lg,
    borderRadius: 999,
    overflow: "hidden",
  },
  pillPrimary: { backgroundColor: c.selected },
  pillSecondary: { backgroundColor: c.surface },
  pillText: { ...type.cardTitle },
  pressed: { opacity: 0.85 },
  closing: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.lg,
    paddingHorizontal: spacing.md,
    backgroundColor: c.bg,
  },
  closingScene: { width: "100%" },
  closingText: { alignItems: "center", gap: spacing.xs },
  closingTitle: { ...type.display, color: c.text, textAlign: "center" },
  closingName: { ...type.cardTitle, color: c.textMuted, textAlign: "center" },
  notFound: {
    flex: 1,
    alignItems: "flex-start",
    gap: spacing.md,
    padding: spacing.md,
    backgroundColor: c.bg,
  },
  notFoundText: { ...type.displaySmall, color: c.text },
}));
