import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useRef } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { PATHS } from "@/content/path";
import { getRecipe } from "@/content/recipes";
import { pathIdOf } from "@/domain/path";
import { useLang } from "@/i18n/LanguageProvider";
import { usePath } from "@/store/useProgress";
import { useUserStore } from "@/store/userStore";
import { format } from "@/strings/format";
import { makeStyles, useTheme } from "@/theme/ThemeProvider";
import { Button } from "@/ui/Button";
import { NotFound } from "@/ui/NotFound";
import { spacing } from "@/ui/theme";
import { useOpenOnce } from "@/ui/useOpenOnce";

/** Barista Yolu ders kartı: yalnızca Yol'dan açılır (tarifin Detay ve Adım Modu'nda görünmez). */
export default function DersScreen() {
  const { t, loc } = useLang();
  const { c } = useTheme();
  const styles = useStyles();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  // Ders kartı kendi yolundan hesaplanır (numara, kilit, atlama); bilinmeyen durakta Kahve Yolu okunur ve "bulunamadı".
  const pathId = pathIdOf(String(id)) ?? "kahve";
  const { stops } = usePath(pathId);
  const setSkipped = useUserStore((s) => s.setSkipped);
  const openRecipe = useOpenOnce(useCallback((recipeId: string) => router.push(`/kahve/${recipeId}`), [router]));

  // Çift dokunmada iki kez geri gidip sekmelerden çıkmasın: ekrandan bir kez çıkılır.
  const leaving = useRef(false);
  const goBack = () => {
    if (leaving.current) return;
    leaving.current = true;
    if (router.canGoBack()) router.back();
    else router.replace("/yol");
  };

  const PATH_CHAPTERS = PATHS.find((p) => p.id === pathId)?.chapters ?? [];
  const chapterIndex = PATH_CHAPTERS.findIndex((ch) => ch.stops.some((s) => s.recipeId === String(id)));
  const chapter = PATH_CHAPTERS[chapterIndex];
  const lesson = chapter?.stops.find((s) => s.recipeId === String(id))?.lesson;
  const recipe = getRecipe(String(id));
  const stop = stops.find((s) => s.recipeId === String(id));
  if (!chapter || !lesson || !recipe || !stop) return <NotFound onBack={goBack} />;

  const name = loc(recipe.name);
  // Önceki duraklar geçilmeden (yapılmadan ya da atlanmadan) ders okunur ama uygulanamaz.
  const locked = stop.status !== "done" && stops.some((s) => s.number < stop.number && (s.status === "next" || s.status === "open"));
  const skip = () => {
    setSkipped(recipe.id, true);
    goBack();
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + spacing.sm, paddingBottom: insets.bottom + spacing.xl }]}
    >
      <Pressable
        onPress={goBack}
        accessibilityRole="button"
        accessibilityLabel={t.yol.lesson.back}
        android_ripple={{ color: c.track }}
        style={({ pressed }) => [styles.back, pressed && styles.pressed]}
      >
        <Ionicons name="arrow-back" size={24} color={c.text} />
      </Pressable>

      <View style={styles.intro}>
        <Text style={styles.meta}>{format(t.yol.lesson.chapter, { no: chapterIndex + 1, name: loc(chapter.title) })}</Text>
        <View style={styles.stopRow}>
          <Text style={styles.stopNumber}>{format(t.yol.lesson.stop, { n: stop.number })}</Text>
          <Text style={styles.coffee}>{name}</Text>
        </View>
        <Text accessibilityRole="header" style={styles.skill}>
          {loc(lesson.skill)}
        </Text>
        {stop.status === "done" && (
          <View style={styles.chip}>
            <Ionicons name="checkmark" size={16} color={c.onSelected} />
            <Text style={styles.chipText}>{t.yol.lesson.done}</Text>
          </View>
        )}
        {stop.status === "skipped" && (
          <View style={[styles.chip, styles.chipMuted]}>
            <Text style={[styles.chipText, styles.chipTextMuted]}>{t.yol.lesson.skipped}</Text>
          </View>
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>{t.yol.lesson.why}</Text>
        <Text style={styles.body}>{loc(lesson.why)}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>{t.yol.lesson.how}</Text>
        {lesson.how.map((how, i) => (
          <View key={i} style={styles.howRow}>
            <Text style={styles.howNumber}>{i + 1}</Text>
            <Text style={[styles.body, styles.howText]}>{loc(how)}</Text>
          </View>
        ))}
      </View>

      <View style={[styles.section, styles.avoid]}>
        <Text style={styles.label}>{t.yol.lesson.avoid}</Text>
        <Text style={styles.body}>{loc(lesson.avoid)}</Text>
      </View>

      <View style={styles.actions}>
        {locked ? (
          <Button label={t.yol.lesson.practiceLocked} onPress={() => {}} minHeight={52} fullWidth disabled />
        ) : (
          <Button label={format(t.yol.lesson.practice, { name })} onPress={() => openRecipe(recipe.id)} minHeight={52} fullWidth />
        )}
        {stop.status === "skipped" ? (
          <Button label={t.yol.lesson.unskip} variant="secondary" onPress={() => setSkipped(recipe.id, false)} fullWidth />
        ) : stop.status !== "done" ? (
          <>
            <Button label={t.yol.lesson.skip} variant="secondary" onPress={skip} fullWidth />
            <Text style={styles.note}>{t.yol.lesson.skipNote}</Text>
          </>
        ) : null}
      </View>
    </ScrollView>
  );
}

const useStyles = makeStyles(({ c, type }) => ({
  screen: { flex: 1, backgroundColor: c.bg },
  content: { paddingHorizontal: spacing.md, gap: spacing.lg },
  back: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 22,
    overflow: "hidden",
    backgroundColor: c.surface,
    elevation: 2,
  },
  pressed: { opacity: 0.85 },
  intro: { gap: spacing.sm },
  meta: { ...type.label, color: c.textMuted },
  stopRow: { flexDirection: "row", alignItems: "baseline", gap: spacing.sm },
  stopNumber: { ...type.numberSmall, color: c.number },
  coffee: { ...type.cardTitle, color: c.text },
  skill: { ...type.display, color: c.text },
  chip: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 999,
    backgroundColor: c.selected,
  },
  chipMuted: { backgroundColor: c.track },
  chipText: { ...type.label, color: c.onSelected },
  chipTextMuted: { color: c.text },
  section: { gap: spacing.sm },
  label: { ...type.cardTitle, color: c.number },
  body: { ...type.body, color: c.text },
  howRow: { flexDirection: "row", gap: spacing.sm },
  howNumber: { ...type.cardTitle, color: c.textMuted, minWidth: 16 },
  howText: { flex: 1 },
  avoid: { padding: spacing.md, borderRadius: 20, backgroundColor: c.surface },
  actions: { gap: spacing.sm },
  note: { ...type.caption, color: c.textMuted },
}));
