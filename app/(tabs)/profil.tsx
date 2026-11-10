import { ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import type { Lang } from "@/i18n/lang";
import { useLang } from "@/i18n/LanguageProvider";
import { makeStyles, useTheme } from "@/theme/ThemeProvider";
import type { ThemeMode } from "@/theme/themeMode";
import { Segmented } from "@/ui/Segmented";
import { spacing } from "@/ui/theme";

const LANGS: readonly Lang[] = ["tr", "en"];
const MODES: readonly ThemeMode[] = ["system", "light", "dark"];

export default function ProfilScreen() {
  const { t, lang, setLang } = useLang();
  const { mode, setMode } = useTheme();
  const styles = useStyles();
  const insets = useSafeAreaInsets();

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + spacing.lg }]}
    >
      <Text accessibilityRole="header" style={styles.title}>
        {t.tabs.profil}
      </Text>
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
  section: { gap: spacing.sm },
  sectionTitle: { ...type.cardTitle, color: c.text },
}));
