import { StyleSheet, Text, View } from "react-native";

import { useLang } from "@/i18n/LanguageProvider";
import { colors, spacing } from "@/ui/theme";

export default function MutfagimScreen() {
  const { t } = useLang();
  return (
    <View style={styles.container}>
      <Text style={styles.text}>{t.common.comingSoon}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: spacing.lg,
    alignItems: "center",
    justifyContent: "center",
  },
  text: { fontSize: 18, color: colors.espresso },
});
