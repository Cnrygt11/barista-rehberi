import { useRouter } from "expo-router";
import { ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import type { Lang } from "@/i18n/lang";
import { useLang } from "@/i18n/LanguageProvider";
import { useProgress } from "@/store/useProgress";
import { format } from "@/strings/format";
import { makeStyles, useTheme } from "@/theme/ThemeProvider";
import type { ThemeMode } from "@/theme/themeMode";
import { Button } from "@/ui/Button";
import { Segmented } from "@/ui/Segmented";
import { spacing } from "@/ui/theme";
import { useOpenOnce } from "@/ui/useOpenOnce";
import { XpBar } from "@/ui/XpBar";

const LANGS: readonly Lang[] = ["tr", "en"];
const MODES: readonly ThemeMode[] = ["system", "light", "dark"];

export default function ProfilScreen() {
  const { t, lang, setLang, loc } = useLang();
  const { mode, setMode } = useTheme();
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const openBadges = useOpenOnce(() => router.push("/rozetler"));
  const { totalXp, level, count, badges } = useProgress();
  const earned = badges.filter((s) => s.earnedAt !== null).length;

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + spacing.lg }]}
    >
      <Text accessibilityRole="header" style={styles.title}>
        {t.tabs.profil}
      </Text>

      <View style={styles.hero}>
        <View style={styles.levelRow}>
          <Text style={styles.level}>{format(t.ilerleme.level, { level: level.level })}</Text>
          <Text style={styles.rank}>{loc(level.title)}</Text>
        </View>
        <XpBar xp={totalXp} level={level} />
        <Text style={styles.xp}>{format(t.ilerleme.xpOf, { xp: totalXp, ceil: level.ceil })}</Text>
        {count === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyText}>{t.ilerleme.emptyBody}</Text>
            <Button label={t.ilerleme.emptyCta} onPress={() => router.push("/yol")} />
          </View>
        ) : (
          <Text style={styles.total}>
            {format(count === 1 ? t.ilerleme.totalOne : t.ilerleme.total, { count })}
          </Text>
        )}
      </View>

      {/* Rozetler çok yer kapladığı için ayrı ekranda (spec 2026-11-16 §9). */}
      <Button
        label={format(t.ilerleme.badgesButton, { earned, total: badges.length })}
        variant="secondary"
        on="bg"
        onPress={openBadges}
        fullWidth
      />

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t.ayarlar.language}</Text>
        <Segmented
          label={t.ayarlar.language}
          options={LANGS.map((code) => ({ value: code, text: t.ayarlar.languageNames[code] }))}
          value={lang}
          onChange={setLang}
        />
      </View>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t.ayarlar.theme}</Text>
        <Segmented
          label={t.ayarlar.theme}
          options={MODES.map((m) => ({ value: m, text: t.ayarlar.themeNames[m] }))}
          value={mode}
          onChange={setMode}
        />
      </View>
    </ScrollView>
  );
}

const useStyles = makeStyles(({ c, type }) => ({
  screen: { flex: 1, backgroundColor: c.bg },
  content: { padding: spacing.md, gap: spacing.lg },
  title: { ...type.display, color: c.text },
  hero: { gap: spacing.sm, padding: spacing.md, borderRadius: 20, backgroundColor: c.surface },
  levelRow: { flexDirection: "row", alignItems: "baseline", flexWrap: "wrap", columnGap: spacing.md },
  level: { ...type.hero, color: c.number },
  rank: { ...type.displaySmall, color: c.text, flexShrink: 1 },
  xp: { ...type.caption, color: c.textMuted, textAlign: "right" },
  total: { ...type.cardTitle, color: c.text },
  empty: { gap: spacing.md, alignItems: "flex-start", paddingTop: spacing.sm },
  emptyText: { ...type.body, color: c.text },
  section: { gap: spacing.sm },
  sectionTitle: { ...type.cardTitle, color: c.text },
}));
