import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import type { Lang } from "@/i18n/lang";
import { useLang } from "@/i18n/LanguageProvider";
import { colors, radius, spacing, typography } from "@/ui/theme";

const LANGS: readonly Lang[] = ["tr", "en"];

export default function ProfilScreen() {
  const { t, lang, setLang } = useLang();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingTop: insets.top + spacing.md }]}>
      <Text accessibilityRole="header" style={styles.heading}>
        {t.ayarlar.language}
      </Text>
      <View accessibilityRole="radiogroup" style={styles.group}>
        {LANGS.map((code) => {
          const checked = code === lang;
          const name = t.ayarlar.languageNames[code];
          return (
            <Pressable
              key={code}
              onPress={() => setLang(code)}
              accessibilityRole="radio"
              accessibilityLabel={name}
              accessibilityState={{ checked }}
              style={[styles.option, checked && styles.optionChecked]}
            >
              <Text style={[styles.label, checked && styles.labelChecked]}>
                {name}
              </Text>
              <Ionicons
                name={checked ? "checkmark-circle" : "ellipse-outline"}
                size={24}
                color={checked ? colors.milk : colors.caramel}
              />
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: spacing.md, gap: spacing.md },
  heading: { ...typography.title, color: colors.espresso },
  group: { gap: spacing.sm },
  option: {
    minHeight: 56,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.caramel,
    backgroundColor: colors.milk,
  },
  optionChecked: { backgroundColor: colors.espresso, borderColor: colors.espresso },
  label: { ...typography.cardTitle, color: colors.espresso },
  labelChecked: { color: colors.milk },
});
