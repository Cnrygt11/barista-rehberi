import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { memo, useCallback, useMemo, useRef, useState } from "react";
import { type LayoutChangeEvent, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BADGES } from "@/content/badges";
import { PATH_CHAPTERS } from "@/content/path";
import { getRecipe } from "@/content/recipes";
import { useLang } from "@/i18n/LanguageProvider";
import { usePath, useProgress } from "@/store/useProgress";
import { format } from "@/strings/format";
import { makeStyles, useTheme } from "@/theme/ThemeProvider";
import { PathLine } from "@/ui/PathLine";
import { pathLayout } from "@/ui/pathLayout";
import { PathStopNode } from "@/ui/PathStopNode";
import { spacing } from "@/ui/theme";
import { useOpenOnce } from "@/ui/useOpenOnce";

/** Barista Yolu: duraklar aşağıdan yukarıya, bir sağa bir sola; dokununca ders kartı açılır. Mutfaktan bağımsız. */
export default function YolScreen() {
  const { t } = useLang();
  const styles = useStyles();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const path = usePath();
  const { badges } = useProgress();
  const [width, setWidth] = useState(0);
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const scrolled = useRef(false);
  const viewport = useRef(0);
  const openLesson = useOpenOnce(useCallback((id: string) => router.push({ pathname: "/yol/[id]", params: { id } }), [router]));

  const layout = useMemo(
    () => pathLayout(width, path.stops, PATH_CHAPTERS.map((ch) => ch.id)),
    [width, path.stops],
  );
  const passedNumbers = useMemo(
    () => new Set(path.stops.filter((s) => s.status === "done" || s.status === "skipped").map((s) => s.number)),
    [path.stops],
  );
  const earned = useMemo(() => new Set(badges.filter((b) => b.earnedAt !== null).map((b) => b.badge.id)), [badges]);
  const fraction = path.total === 0 ? 0 : path.passed / path.total;
  const pathTop = useRef(0);

  const onPathLayout = (e: LayoutChangeEvent) => {
    setWidth(e.nativeEvent.layout.width);
    pathTop.current = e.nativeEvent.layout.y;
  };
  // Açılışta sıradaki durak ekranın ortasına gelir (yoksa en üstte kalır); yalnızca bir kez.
  const onContentSizeChange = () => {
    if (scrolled.current || width === 0) return;
    scrolled.current = true;
    const target = layout.nodes.find((n) => n.recipeId === path.next);
    if (target) scroll.current?.scrollTo({ y: Math.max(0, pathTop.current + target.y - viewport.current / 2), animated: false });
  };

  return (
    <ScrollView
      ref={scroll}
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + spacing.lg }]}
      onLayout={(e) => (viewport.current = e.nativeEvent.layout.height)}
      onContentSizeChange={onContentSizeChange}
    >
      <Text accessibilityRole="header" style={styles.title}>
        {t.yol.title}
      </Text>
      <View style={styles.progress}>
        <Text style={styles.count}>{format(t.yol.count, { done: path.passed, total: path.total })}</Text>
        {path.next === null && <Text style={styles.complete}>{t.yol.complete}</Text>}
        <View
          accessible
          accessibilityRole="progressbar"
          accessibilityLabel={format(t.yol.progressA11y, { done: path.passed, total: path.total })}
          accessibilityValue={{ min: 0, max: path.total, now: path.passed }}
          style={styles.track}
        >
          <View style={[styles.fill, { width: `${fraction * 100}%` }]} />
        </View>
      </View>
      <View onLayout={onPathLayout} style={{ height: layout.height }}>
        {width > 0 && <PathLine layout={layout} width={width} passed={passedNumbers} />}
        {layout.headers.map(({ chapterId, y }) => {
          const index = PATH_CHAPTERS.findIndex((ch) => ch.id === chapterId);
          const chapter = PATH_CHAPTERS[index];
          const state = path.chapters.find((ch) => ch.id === chapterId)!;
          return (
            <ChapterHeader
              key={chapterId}
              no={index + 1}
              titleText={chapter.title}
              passed={state.passed}
              total={state.total}
              isPassed={state.isPassed}
              badgeIcon={BADGES.find((b) => b.id === chapter.badgeId)?.icon ?? "ribbon-outline"}
              earned={earned.has(chapter.badgeId)}
              y={y}
            />
          );
        })}
        {layout.nodes.map((node) => {
          const recipe = getRecipe(node.recipeId)!;
          const stop = path.stops.find((s) => s.recipeId === node.recipeId)!;
          const lesson = PATH_CHAPTERS.flatMap((ch) => ch.stops).find((s) => s.recipeId === node.recipeId)!.lesson;
          return (
            <StopNode key={node.recipeId} recipe={recipe} lessonSkill={lesson.skill} status={stop.status} node={node} onOpen={openLesson} />
          );
        })}
      </View>
    </ScrollView>
  );
}

/** Düğüm: beceri adını dile göre çözer, memo'lu düğüme düz değerler verir. */
function StopNode({
  recipe,
  lessonSkill,
  status,
  node,
  onOpen,
}: {
  recipe: NonNullable<ReturnType<typeof getRecipe>>;
  lessonSkill: { tr: string; en: string };
  status: ReturnType<typeof usePath>["stops"][number]["status"];
  node: { number: number; x: number; y: number };
  onOpen(id: string): void;
}) {
  const { loc } = useLang();
  return (
    <PathStopNode
      recipe={recipe}
      number={node.number}
      skill={loc(lessonSkill)}
      status={status}
      x={node.x}
      y={node.y}
      onOpen={onOpen}
    />
  );
}

interface HeaderProps {
  no: number;
  titleText: { tr: string; en: string };
  passed: number;
  total: number;
  isPassed: boolean;
  badgeIcon: React.ComponentProps<typeof Ionicons>["name"];
  earned: boolean;
  y: number;
}

/** Bölüm başlığı: numara, ad, "2 / 4"; geçildiyse işaret, rozet kazanıldıysa dolu simge. */
const ChapterHeader = memo(function ChapterHeader({ no, titleText, passed, total, isPassed, badgeIcon, earned, y }: HeaderProps) {
  const { t, loc } = useLang();
  const { c } = useTheme();
  const styles = useStyles();
  const name = loc(titleText);
  const label = [
    format(t.yol.chapterA11y, { no, name, passed, total }),
    isPassed && t.yol.chapterPassed,
    earned && t.yol.badgeEarned,
  ]
    .filter(Boolean)
    .join(", ");
  return (
    <View accessible accessibilityRole="header" accessibilityLabel={label} style={[styles.header, { top: y }]}>
      <View style={styles.headerText}>
        <Text style={styles.chapterNo}>{format(t.yol.chapterNo, { no })}</Text>
        <Text style={styles.chapterName}>{name}</Text>
      </View>
      <Text style={styles.chapterCount}>{format(t.yol.count, { done: passed, total })}</Text>
      {isPassed && <Text style={styles.chapterPassed}>{t.yol.chapterPassed}</Text>}
      <Ionicons
        name={earned ? (badgeIcon.replace("-outline", "") as HeaderProps["badgeIcon"]) : badgeIcon}
        size={26}
        color={earned ? c.number : c.track}
      />
    </View>
  );
});

const useStyles = makeStyles(({ c, type }) => ({
  screen: { flex: 1, backgroundColor: c.bg },
  content: { padding: spacing.md, gap: spacing.lg },
  title: { ...type.display, color: c.text },
  progress: { gap: spacing.sm },
  count: { ...type.number, color: c.number },
  complete: { ...type.cardTitle, color: c.text },
  track: { height: 10, borderRadius: 5, overflow: "hidden", backgroundColor: c.track },
  fill: { height: "100%", borderRadius: 5, backgroundColor: c.number },
  header: {
    position: "absolute",
    left: 0,
    right: 0,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: 20,
    backgroundColor: c.surface,
  },
  headerText: { flex: 1, gap: 2 },
  chapterNo: { ...type.caption, color: c.textMuted },
  chapterName: { ...type.displaySmall, color: c.text },
  chapterCount: { ...type.cardTitle, color: c.number },
  chapterPassed: { ...type.caption, color: c.textMuted },
}));
