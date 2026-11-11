import { Ionicons } from "@expo/vector-icons";
import { useKeepAwake } from "expo-keep-awake";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useMemo, useRef, useState } from "react";
import { Pressable, Text, View } from "react-native";
import PagerView from "react-native-pager-view";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { SceneCanvas } from "@/animation/SceneCanvas";
import { SceneFontsProvider } from "@/animation/SceneFonts";
import type { AnimationSpec } from "@/animation/types";
import { getRecipe } from "@/content/recipes";
import type { TimerState } from "@/domain/timer";
import { useStepTimers } from "@/domain/useStepTimers";
import { useLang } from "@/i18n/LanguageProvider";
import { makeStyles, useTheme } from "@/theme/ThemeProvider";
import { Button } from "@/ui/Button";
import { NotFound } from "@/ui/NotFound";
import { StepPage } from "@/ui/StepPage";
import { StepProgress } from "@/ui/StepProgress";
import { TimerChip } from "@/ui/TimerChip";
import { spacing } from "@/ui/theme";

/** Kapanış sahnesi: fincanda latte katmanları, hafif buhar. */
const CLOSING_SCENE: AnimationSpec = {
  type: "steam",
  vessel: "cup",
  params: { base: ["espresso", "milk", "foam"] },
};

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
  // Sayfa başına sabit geri çağrı: memo'lu sayfalar yalnızca kendi zamanlayıcıları değişince çizilir.
  const onTimers = useMemo(
    () => steps.map((_, i) => (change: (s: TimerState, now: number) => TimerState) => update(i, change)),
    [steps, update],
  );

  // Detay'a döner; derin linkle açıldıysa Detay'ı (kahve yoksa Keşfet'i) açar.
  const goBack = () => {
    if (router.canGoBack()) router.back();
    else if (recipe) router.replace({ pathname: "/kahve/[id]", params: { id } });
    else router.replace("/");
  };

  if (!recipe || !method) {
    return <NotFound onBack={goBack} minHeight={48} />;
  }

  if (finished) {
    return (
      <SceneFontsProvider>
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
          <Button label={t.bitis.back} onPress={goBack} minHeight={48} />
        </View>
      </SceneFontsProvider>
    );
  }

  const goTo = (i: number) => {
    setIndex(i);
    pager.current?.setPage(i);
  };
  const last = index === steps.length - 1;

  return (
    <SceneFontsProvider>
      <View testID="adim-ekran" style={[styles.screen, { paddingTop: insets.top + spacing.sm }]}>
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
                renderScene={Math.abs(i - index) <= 1}
                timer={clock.timers[i]}
                now={clock.timers[i] ? clock.now : undefined}
                onTimer={onTimers[i]}
              />
            </View>
          ))}
        </PagerView>

        <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.md }]}>
          {index > 0 && (
            <Button label={t.adim.prev} onPress={() => goTo(index - 1)} variant="secondary" minHeight={48} />
          )}
          <View style={styles.footerMain}>
            {last ? (
              <Button
                label={t.adim.done}
                onPress={() => {
                  stopAll();
                  setFinished(true);
                }}
                minHeight={48}
                fullWidth
              />
            ) : (
              <Button label={t.adim.next} onPress={() => goTo(index + 1)} minHeight={48} fullWidth />
            )}
          </View>
        </View>
      </View>
    </SceneFontsProvider>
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
  footer: { flexDirection: "row", gap: spacing.sm, paddingHorizontal: spacing.md, paddingTop: spacing.sm },
  footerMain: { flex: 1 },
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
}));
