import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useRef } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BADGE_GROUPS, badgeGroup } from "@/domain/badges";
import { useLang } from "@/i18n/LanguageProvider";
import { useProgress } from "@/store/useProgress";
import { format } from "@/strings/format";
import { makeStyles, useTheme } from "@/theme/ThemeProvider";
import { BadgeCard } from "@/ui/BadgeCard";
import { spacing } from "@/ui/theme";

/** Rozetler: Profil'deki düğmeden açılır; rozetler gruplarıyla (Kahve, Diğer içecekler, yollar). Boş grup yok. */
export default function RozetlerScreen() {
  const { t } = useLang();
  const { c } = useTheme();
  const styles = useStyles();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { badges } = useProgress();
  const earned = badges.filter((s) => s.earnedAt !== null).length;
  const groups = BADGE_GROUPS.map((group) => ({
    group,
    statuses: badges.filter((s) => badgeGroup(s.badge) === group),
  })).filter((g) => g.statuses.length > 0);

  // Çift dokunmada iki kez geri gidip sekmelerden çıkmasın; derin linkle açıldıysa Profil açılır.
  const leaving = useRef(false);
  const goBack = () => {
    if (leaving.current) return;
    leaving.current = true;
    if (router.canGoBack()) router.back();
    else router.replace("/profil");
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + spacing.sm, paddingBottom: insets.bottom + spacing.xl }]}
    >
      <Pressable
        onPress={goBack}
        accessibilityRole="button"
        accessibilityLabel={t.rozetler.back}
        android_ripple={{ color: c.track }}
        style={({ pressed }) => [styles.back, pressed && styles.pressed]}
      >
        <Ionicons name="arrow-back" size={24} color={c.text} />
      </Pressable>

      <View style={styles.titleRow}>
        <Text accessibilityRole="header" style={styles.title}>
          {t.rozetler.title}
        </Text>
        <Text style={styles.count}>{format(t.ilerleme.badgesCount, { earned, total: badges.length })}</Text>
      </View>

      {groups.map(({ group, statuses }) => (
        <View key={group} style={styles.section}>
          <Text accessibilityRole="header" style={styles.sectionTitle}>
            {t.rozetler.groups[group]}
          </Text>
          <View style={styles.grid}>
            {statuses.map(({ badge, earnedAt }) => (
              <View key={badge.id} style={styles.cell}>
                <BadgeCard badge={badge} earned={earnedAt !== null} />
              </View>
            ))}
          </View>
        </View>
      ))}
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
  titleRow: { flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", gap: spacing.md },
  title: { ...type.display, color: c.text, flexShrink: 1 },
  count: { ...type.number, color: c.number },
  section: { gap: spacing.sm },
  sectionTitle: { ...type.cardTitle, color: c.text },
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: spacing.sm },
  cell: { width: "48.5%" },
}));
