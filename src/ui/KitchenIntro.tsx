import { Text, View } from "react-native";

import { useLang } from "@/i18n/LanguageProvider";
import { makeStyles } from "@/theme/ThemeProvider";
import { Button } from "@/ui/Button";
import { spacing } from "@/ui/theme";

/** Envanter boşken Keşfet'te şeritlerin yerine çıkan çağrı. */
export function KitchenIntro({ onPress }: { onPress(): void }) {
  const { t } = useLang();
  const styles = useStyles();
  return (
    <View style={styles.block}>
      <Text style={styles.title}>{t.kesfet.introTitle}</Text>
      <Text style={styles.body}>{t.kesfet.introBody}</Text>
      <View style={styles.action}>
        <Button label={t.kesfet.introCta} onPress={onPress} />
      </View>
    </View>
  );
}

const useStyles = makeStyles(({ c, type }) => ({
  block: { gap: spacing.sm, padding: spacing.lg, borderRadius: 20, backgroundColor: c.surface },
  title: { ...type.displaySmall, color: c.text },
  body: { ...type.body, color: c.textMuted },
  action: { alignItems: "flex-start", paddingTop: spacing.sm },
}));
