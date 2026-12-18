import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { memo, useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";
import { type LayoutChangeEvent, ScrollView, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BADGES } from "@/content/badges";
import { PATHS } from "@/content/path";
import { getRecipe } from "@/content/recipes";
import type { PathId } from "@/content/types";
import { pathStops } from "@/domain/path";
import type { LocalizedText } from "@/i18n/lang";
import { useLang } from "@/i18n/LanguageProvider";
import { usePath, useProgress } from "@/store/useProgress";
import { format } from "@/strings/format";
import { makeStyles, useTheme } from "@/theme/ThemeProvider";
import { PathLine } from "@/ui/PathLine";
import { HEADER_H, initialScrollY, inPathWindow, LABEL_ABOVE, LABEL_BELOW, pathLayout, pathWindow } from "@/ui/pathLayout";
import { PathStopNode } from "@/ui/PathStopNode";
import { Segmented } from "@/ui/Segmented";
import { spacing } from "@/ui/theme";
import { useOpenOnce } from "@/ui/useOpenOnce";

// İçerik sabit: düğüm ve başlık bilgileri bir kez hazırlanır. Tarif ve bölüm id'leri bütün yollarda
// tekil (doğrulayıcı); bölüm numarası kendi yolunda 1'den başlar.
const LESSON_SKILL = new Map(
  PATHS.flatMap((p) => p.chapters.flatMap((ch) => ch.stops.map((s) => [s.recipeId, s.lesson.skill] as const))),
);
const CHAPTER_INFO = new Map(
  PATHS.flatMap((p) =>
    p.chapters.map((ch, i) => [ch.id, { no: i + 1, title: ch.title, badgeId: ch.badgeId, icon: BADGES.find((b) => b.id === ch.badgeId)?.icon ?? "ribbon-outline" }] as const),
  ),
);
// Katalogda durağı olan yollar: yalnızca ikisi de doluysa anahtar görünür.
const SHOWN_PATHS = PATHS.filter((p) => pathStops(p.id).length > 0);

/** Barista Yolu: Kahve Yolu | Tezgâh Yolu; açılışta ilk yol. */
export default function YolScreen() {
  const [pathId, setPathId] = useState<PathId>(SHOWN_PATHS[0]?.id ?? "kahve");
  // Yol değişince gövde yeniden kurulmaz (kurulsaydı kaydırma alanı, çizgi ve ölçümler sıfırlanır, ekran
  // bir an bozulurdu; telefonda görüldü). Pencere ve "sıradakine kaydır" PathBody içinde yeni yola göre yenilenir.
  return <PathBody pathId={pathId} onSelectPath={setPathId} />;
}

/** Bir yol: duraklar yukarıdan aşağıya, bir sağa bir sola; dokununca ders kartı açılır. Mutfaktan bağımsız. */
function PathBody({ pathId, onSelectPath }: { pathId: PathId; onSelectPath(id: PathId): void }) {
  const { t, loc } = useLang();
  const styles = useStyles();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const path = usePath(pathId);
  const pathInfo = PATHS.find((p) => p.id === pathId)!;
  const { badges } = useProgress();
  const [width, setWidth] = useState(0);
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const scrolled = useRef(false);
  const viewport = useRef(0);
  const openLesson = useOpenOnce(useCallback((id: string) => router.push({ pathname: "/yol/[id]", params: { id } }), [router]));

  const layout = useMemo(
    () => pathLayout(width, path.stops, pathInfo.chapters.map((ch) => ch.id)),
    [width, path.stops, pathInfo],
  );
  const passedNumbers = useMemo(
    () => new Set(path.stops.filter((s) => s.status === "done" || s.status === "skipped").map((s) => s.number)),
    [path.stops],
  );
  const statusOf = useMemo(() => new Map(path.stops.map((s) => [s.recipeId, s.status])), [path.stops]);
  const earned = useMemo(() => new Set(badges.filter((b) => b.earnedAt !== null).map((b) => b.badge.id)), [badges]);
  const fraction = path.total === 0 ? 0 : path.passed / path.total;
  const pathTop = useRef<number | null>(null);
  // Yalnızca ekrana yakın duraklar ve çizgi parçaları kurulur. İlk pencere, açılışta kaydırılacak yerin
  // (sıradaki durak; yoksa yolun başı) çevresidir; ölçümler gelince ve kaydırdıkça güncellenir.
  const screenH = useWindowDimensions().height;
  const windowAtNext = () => pathWindow(layout.nodes.find((n) => n.recipeId === path.next)?.y ?? screenH / 2, screenH);
  const [win, setWin] = useState(windowAtNext);
  // Yol değişince pencere aynı çizimde yeni yolun sıradaki durağına taşınır (eski yolun penceresi boş kalabilir).
  const [shownPath, setShownPath] = useState(pathId);
  if (shownPath !== pathId) {
    setShownPath(pathId);
    setWin(windowAtNext());
  }
  const updateWindow = useCallback((scrollY: number) => {
    if (pathTop.current === null || viewport.current === 0) return;
    const next = pathWindow(scrollY - pathTop.current + viewport.current / 2, viewport.current);
    setWin((w) => (w.top === next.top && w.bottom === next.bottom ? w : next));
  }, []);

  // Sıradaki durak ekranın ortasına gelir (yoksa yerinde kalır): açılışta iki ölçüm de gelince ve
  // sekmeye her dönüşte (kullanıcı başka yere kaydırmış olsa da). Ölçümlerin sırası belli değil.
  const latest = useRef({ layout, next: path.next });
  // Ref çizim sırasında değil, kayıttan (commit) sonra yazılır; ölçüm ve odak olayları ondan sonra gelir.
  useLayoutEffect(() => {
    latest.current = { layout, next: path.next };
  });
  const scrollToNext = useCallback(() => {
    if (pathTop.current === null || viewport.current === 0) return false;
    const y = initialScrollY(latest.current.layout, latest.current.next, pathTop.current, viewport.current);
    if (y !== null) {
      scroll.current?.scrollTo({ y, animated: false });
      updateWindow(y);
    }
    return true;
  }, [updateWindow]);
  const tryScroll = () => {
    if (!scrolled.current) scrolled.current = scrollToNext();
  };
  useFocusEffect(
    useCallback(() => {
      scrollToNext();
    }, [scrollToNext]),
  );
  // Yol değişince yeni yolun sıradaki durağına kaydırılır (açılıştaki kaydırma tryScroll'da).
  const scrolledPath = useRef(pathId);
  useLayoutEffect(() => {
    if (pathId === scrolledPath.current) return;
    scrolledPath.current = pathId;
    scrollToNext();
  }, [pathId, scrollToNext]);
  const onPathLayout = (e: LayoutChangeEvent) => {
    setWidth(e.nativeEvent.layout.width);
    pathTop.current = e.nativeEvent.layout.y;
    tryScroll();
  };

  return (
    <ScrollView
      testID="yol-kaydirma"
      ref={scroll}
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + spacing.lg }]}
      onLayout={(e) => {
        viewport.current = e.nativeEvent.layout.height;
        tryScroll();
      }}
      onScroll={(e) => updateWindow(e.nativeEvent.contentOffset.y)}
      scrollEventThrottle={32}
    >
      <Text accessibilityRole="header" style={styles.title}>
        {t.yol.title}
      </Text>
      {SHOWN_PATHS.length > 1 && (
        <Segmented
          label={t.yol.pathLabel}
          options={SHOWN_PATHS.map((p) => ({ value: p.id, text: loc(p.title) }))}
          value={pathId}
          onChange={onSelectPath}
        />
      )}
      <View style={styles.progress}>
        <Text style={styles.count}>{format(t.yol.count, { done: path.passed, total: path.total })}</Text>
        {path.next === null && <Text style={styles.complete}>{format(t.yol.complete, { name: loc(pathInfo.title) })}</Text>}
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
      <View testID="yol-alani" onLayout={onPathLayout} style={{ height: layout.height }}>
        {width > 0 && <PathLine layout={layout} width={width} passed={passedNumbers} window={win} />}
        {layout.headers.filter(({ y }) => inPathWindow(win, y, y + HEADER_H)).map(({ chapterId, y }) => {
          const info = CHAPTER_INFO.get(chapterId)!;
          const state = path.chapters.find((ch) => ch.id === chapterId)!;
          return (
            <ChapterHeader
              key={chapterId}
              no={info.no}
              titleText={info.title}
              passed={state.passed}
              total={state.total}
              isPassed={state.isPassed}
              badgeIcon={info.icon}
              earned={earned.has(info.badgeId)}
              y={y}
            />
          );
        })}
        {layout.nodes.filter(({ y }) => inPathWindow(win, y - LABEL_ABOVE, y + LABEL_BELOW)).map((node) => (
          <PathStopNode
            key={node.recipeId}
            recipe={getRecipe(node.recipeId)!}
            number={node.number}
            skill={LESSON_SKILL.get(node.recipeId)!}
            status={statusOf.get(node.recipeId)!}
            x={node.x}
            y={node.y}
            onOpen={openLesson}
          />
        ))}
      </View>
    </ScrollView>
  );
}

interface HeaderProps {
  no: number;
  titleText: LocalizedText;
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
        <Text style={styles.chapterName} numberOfLines={1} adjustsFontSizeToFit>
          {name}
        </Text>
      </View>
      <Text style={styles.chapterCount}>{format(t.yol.count, { done: passed, total })}</Text>
      {isPassed && <Text style={styles.chapterPassed}>{t.yol.chapterPassed}</Text>}
      {/* Kazanılınca simge karamel renkle belirginleşir (biçim aynı, durum etiketle de söylenir). */}
      <Ionicons name={badgeIcon} size={26} color={earned ? c.number : c.textMuted} />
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
