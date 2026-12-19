import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useKeepAwake } from "expo-keep-awake";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useMemo, useRef, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import PagerView from "react-native-pager-view";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useReduceMotion } from "@/animation/reducedMotion";
import { SceneFontsProvider } from "@/animation/SceneFonts";
import { getRecipe } from "@/content/recipes";
import { resolveMethod } from "@/domain/aroma";
import type { Method, Recipe } from "@/content/types";
import { gains, type Gains } from "@/domain/gains";
import type { TimerState } from "@/domain/timer";
import { useStepTimers } from "@/domain/useStepTimers";
import { celebrate } from "@/feedback/celebrate";
import { useLang } from "@/i18n/LanguageProvider";
import { useUserStore } from "@/store/userStore";
import { makeStyles, useTheme } from "@/theme/ThemeProvider";
import { Button } from "@/ui/Button";
import { NotFound } from "@/ui/NotFound";
import { measurements } from "@/animation/measurements";
import { StepPage } from "@/ui/StepPage";
import { StepProgress } from "@/ui/StepProgress";
import { TimerChip } from "@/ui/TimerChip";
import { spacing } from "@/ui/theme";
import { XpGain } from "@/ui/XpGain";

/** Adresteki tarifi ve yöntemi bulur; bulunamazsa "bulunamadı", bulunursa Adım Modu. */
export default function AdimScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id: string; yontem?: string; aroma?: string }>();
  const id = String(params.id);
  const recipe = getRecipe(id);
  const aromaId = params.aroma === undefined ? undefined : String(params.aroma);
  // Yöntem ya da aroma verilmezse ilki; bilinmeyen yöntem ya da aroma "bulunamadı".
  const method = recipe
    ? resolveMethod(recipe, params.yontem === undefined ? recipe.methods[0].id : String(params.yontem), aromaId)
    : undefined;

  // Detay'a döner; derin linkle açıldıysa Detay'ı (kahve yoksa Keşfet'i) açar.
  const goBack = () => {
    if (router.canGoBack()) router.back();
    else if (recipe) router.replace({ pathname: "/kahve/[id]", params: { id } });
    else router.replace("/");
  };

  if (!recipe || !method) {
    return <NotFound onBack={goBack} minHeight={48} />;
  }
  return <StepMode recipe={recipe} method={method} aromaId={aromaId} onBack={goBack} />;
}

function StepMode({
  recipe,
  method,
  aromaId,
  onBack: goBack,
}: {
  recipe: Recipe;
  method: Method;
  aromaId: string | undefined;
  onBack(): void;
}) {
  const { t, loc } = useLang();
  const { c } = useTheme();
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  useKeepAwake(undefined, { suppressDeactivateWarnings: true });
  const { steps } = method;
  const volumes = useMemo(() => measurements(steps), [steps]);

  const [index, setIndex] = useState(0);
  const [result, setResult] = useState<Gains | null>(null);
  const recorded = useRef(false);
  const reduceMotion = useReduceMotion();
  const pager = useRef<PagerView>(null);
  const { clock, chip, update, stopAll } = useStepTimers(steps, index);
  // Sayfa başına sabit geri çağrı: memo'lu sayfalar yalnızca kendi zamanlayıcıları değişince çizilir.
  const onTimers = useMemo(
    () => steps.map((_, i) => (change: (s: TimerState, now: number) => TimerState) => update(i, change)),
    [steps, update],
  );
  if (result) {
    return (
      <ScrollView
        testID="adim-bitis"
        style={styles.closingScroll}
        contentContainerStyle={[
          styles.closing,
          { paddingTop: insets.top + spacing.lg, paddingBottom: insets.bottom + spacing.lg },
        ]}
      >
        {/* Kapanışta yapılan tarifin fotoğrafı (kullanıcı kararı, 2026-12-19); ad altında yazılı, görsel ekran okuyucuda atlanır. */}
        <Image
          testID="bitis-foto"
          source={recipe.photo}
          style={styles.closingPhoto}
          contentFit="cover"
          cachePolicy="memory-disk"
          accessible={false}
        />
        <View style={styles.closingText}>
          <Text style={styles.closingTitle}>{t.bitis.title}</Text>
          <Text style={styles.closingName}>{loc(recipe.name)}</Text>
        </View>
        <XpGain gains={result} reduceMotion={reduceMotion} />
        <Button label={t.bitis.back} onPress={goBack} minHeight={48} />
      </ScrollView>
    );
  }

  const goTo = (i: number) => {
    setIndex(i);
    pager.current?.setPage(i);
  };
  const last = index === steps.length - 1;

  // "Yaptım!": kayıt bir kez eklenir (çift dokunma ya da yeniden çizim ikinci kayıt üretmez).
  const finish = () => {
    if (recorded.current) return;
    recorded.current = true;
    const stored = useUserStore.getState().completions;
    const record = useUserStore.getState().complete(recipe.id, method.id, aromaId);
    // "Önce", yeni kayıt dışındaki her şeydir: complete okuma hatasından kurtulup kayıtlı geçmişi
    // de eklemiş olabilir; o geçmiş bu kahvenin kazancı sayılmaz. Kurtarma olmadıysa deponun önceki
    // dizisi kullanılır: ilerlemesi ortak önbellekte (progressOf), yeniden hesaplanmaz.
    const after = useUserStore.getState().completions;
    const unchanged = after.length === stored.length + 1 && after[after.length - 1] === record;
    const g = gains(unchanged ? stored : after.filter((c) => c.id !== record.id), after);
    stopAll();
    setResult(g);
    void celebrate(g);
  };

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
                known={volumes[i]}
                number={i + 1}
                total={steps.length}
                active={i === index}
                renderScene={Math.abs(i - index) <= 1}
                timer={clock.timers[i]}
                // Saat yalnızca çalışan sayaca gider: boştaki, duraklatılmış ya da bitmiş sayaç tikte çizilmez.
                now={clock.timers[i]?.status === "running" ? clock.now : undefined}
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
                onPress={finish}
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
  closingScroll: { flex: 1, backgroundColor: c.bg },
  closing: {
    flexGrow: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.lg,
    paddingHorizontal: spacing.md,
    backgroundColor: c.bg,
  },
  closingPhoto: { width: "100%", maxWidth: 320, aspectRatio: 1, borderRadius: 14, backgroundColor: c.track },
  closingText: { alignItems: "center", gap: spacing.xs },
  closingTitle: { ...type.display, color: c.text, textAlign: "center" },
  closingName: { ...type.cardTitle, color: c.textMuted, textAlign: "center" },
}));
