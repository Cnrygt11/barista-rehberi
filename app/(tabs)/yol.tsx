import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { memo, useCallback, useMemo } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BARISTA_PATH } from "@/content/path";
import { getRecipe } from "@/content/recipes";
import type { Recipe } from "@/content/types";
import { defaultSteps } from "@/domain/steps";
import { useLang } from "@/i18n/LanguageProvider";
import { usePath } from "@/store/useProgress";
import { useUserStore } from "@/store/userStore";
import { format } from "@/strings/format";
import { makeStyles, useTheme } from "@/theme/ThemeProvider";
import { stepsText } from "@/ui/stepsText";
import { useOpenOnce } from "@/ui/useOpenOnce";
import { spacing } from "@/ui/theme";

export default function YolScreen() {
  const { t } = useLang();
  const styles = useStyles();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  // Geçici köprü (Görev 5'te ekran baştan yazılır).
  const { passed, total, next, stops } = usePath();
  const path = { done: passed, total };
  const doneIds = new Set(stops.filter((x) => x.status === "done").map((x) => x.recipeId));
  const inventory = useUserStore((s) => s.inventory);
  // Sabit ve çift dokunmaya dayanıklı: memo'lu duraklar yalnızca kendi verisi değişince çizilir.
  const openRecipe = useOpenOnce(useCallback((id: string) => router.push(`/kahve/${id}`), [router]));
  // Rota ve adım sayıları yalnızca envanter değişince yeniden hesaplanır.
  const route = useMemo(
    () =>
      BARISTA_PATH.flatMap((id) => getRecipe(id) ?? []).map((recipe) => ({
        recipe,
        steps: defaultSteps(recipe, inventory),
      })),
    [inventory],
  );
  const fraction = path.total === 0 ? 0 : path.done / path.total;

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + spacing.lg }]}
    >
      <Text accessibilityRole="header" style={styles.title}>
        {t.yol.title}
      </Text>
      <View style={styles.progress}>
        <Text style={styles.count}>{format(t.yol.count, { done: path.done, total: path.total })}</Text>
        {next === null && <Text style={styles.complete}>{t.yol.complete}</Text>}
        <View
          accessible
          accessibilityRole="progressbar"
          accessibilityLabel={format(t.yol.progressA11y, { done: path.done, total: path.total })}
          accessibilityValue={{ min: 0, max: path.total, now: path.done }}
          style={styles.track}
        >
          <View style={[styles.fill, { width: `${fraction * 100}%` }]} />
        </View>
      </View>
      <View>
        {route.map(({ recipe, steps }, i) => (
          <Stop
            key={recipe.id}
            recipe={recipe}
            number={i + 1}
            steps={steps}
            first={i === 0}
            last={i === route.length - 1}
            done={doneIds.has(recipe.id)}
            isNext={recipe.id === next}
            onOpen={openRecipe}
          />
        ))}
      </View>
    </ScrollView>
  );
}

interface StopProps {
  recipe: Recipe;
  number: number;
  /** Kartla aynı: Detay'ın açılışta seçeceği yöntemin adım sayısı. */
  steps: number;
  first: boolean;
  last: boolean;
  done: boolean;
  isNext: boolean;
  onOpen(id: string): void;
}

/** Rota durağı: solda çizgi üzerinde nokta, sağda kahve. Sıradaki durak iri kart. */
const Stop = memo(function Stop({ recipe, number, steps, first, last, done, isNext, onOpen }: StopProps) {
  const { t, loc } = useLang();
  const { c } = useTheme();
  const styles = useStyles();
  const name = loc(recipe.name);
  const stepsLabel = stepsText(t, steps);
  const label = [
    `${number}. ${name}`,
    stepsLabel,
    done && t.yol.stepDone,
    isNext && t.yol.nextA11y,
    isNext && t.yol.bonus,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <Pressable
      testID={`yol-durak-${recipe.id}`}
      onPress={() => onOpen(recipe.id)}
      accessibilityRole="button"
      accessibilityLabel={label}
      android_ripple={{ color: c.track }}
      style={({ pressed }) => [styles.stop, pressed && styles.pressed]}
    >
      <View style={styles.rail}>
        <View style={[styles.line, first && styles.hidden]} />
        <View style={[styles.dot, done && styles.dotDone, isNext && styles.dotNext]}>
          {done && <Ionicons name="checkmark" size={14} color={c.onSelected} />}
        </View>
        <View style={[styles.line, last && styles.hidden]} />
      </View>
      <View style={[styles.body, isNext && styles.nextCard]}>
        {isNext && <Text style={styles.nextLabel}>{t.yol.next}</Text>}
        <View style={styles.nameRow}>
          <Text style={styles.number}>{number}</Text>
          <Text style={isNext ? styles.nextName : styles.name}>{name}</Text>
        </View>
        <Text style={styles.meta}>{stepsLabel}</Text>
        {isNext && <Text style={styles.bonus}>{t.yol.bonus}</Text>}
      </View>
    </Pressable>
  );
});

const DOT = 18;

const useStyles = makeStyles(({ c, type }) => ({
  screen: { flex: 1, backgroundColor: c.bg },
  content: { padding: spacing.md, gap: spacing.lg },
  title: { ...type.display, color: c.text },
  progress: { gap: spacing.sm },
  count: { ...type.number, color: c.number },
  complete: { ...type.cardTitle, color: c.text },
  track: { height: 10, borderRadius: 5, overflow: "hidden", backgroundColor: c.track },
  fill: { height: "100%", borderRadius: 5, backgroundColor: c.number },
  stop: { flexDirection: "row", gap: spacing.md, minHeight: 72 },
  pressed: { opacity: 0.85 },
  rail: { width: DOT, alignItems: "center" },
  line: { flex: 1, width: 2, backgroundColor: c.track },
  hidden: { backgroundColor: "transparent" },
  dot: {
    width: DOT,
    height: DOT,
    borderRadius: DOT / 2,
    borderWidth: 2,
    borderColor: c.track,
    backgroundColor: c.bg,
    alignItems: "center",
    justifyContent: "center",
  },
  dotDone: { borderColor: c.number, backgroundColor: c.number },
  dotNext: { borderColor: c.accent, borderWidth: 4 },
  body: { flex: 1, justifyContent: "center", gap: 2, paddingVertical: spacing.sm },
  nextCard: {
    marginVertical: spacing.sm,
    padding: spacing.md,
    gap: spacing.xs,
    borderRadius: 20,
    backgroundColor: c.surface,
  },
  nextLabel: { ...type.caption, color: c.accent },
  nameRow: { flexDirection: "row", alignItems: "baseline", gap: spacing.sm },
  number: { ...type.cardTitle, color: c.textMuted },
  name: { ...type.cardTitle, color: c.text },
  nextName: { ...type.displaySmall, color: c.text },
  meta: { ...type.caption, color: c.textMuted },
  bonus: { ...type.caption, color: c.number },
}));
