import { Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useLang } from "@/i18n/LanguageProvider";
import { makeStyles } from "@/theme/ThemeProvider";
import { Button } from "@/ui/Button";
import { spacing } from "@/ui/theme";

interface Props {
  onBack(): void;
  testID?: string;
  /** Geri butonunun en az yüksekliği (dp); verilmezse Button'un varsayılanı. */
  minHeight?: number;
}

/** Bilinmeyen kahve: mesaj ve geri dönüş butonu, durum çubuğunun altında. */
export function NotFound({ onBack, testID, minHeight }: Props) {
  const { t } = useLang();
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  return (
    <View testID={testID} style={[styles.screen, { paddingTop: insets.top + spacing.lg }]}>
      <Text style={styles.text}>{t.detay.notFound}</Text>
      <Button label={t.detay.back} onPress={onBack} minHeight={minHeight} />
    </View>
  );
}

const useStyles = makeStyles(({ c, type }) => ({
  screen: {
    flex: 1,
    alignItems: "flex-start",
    gap: spacing.md,
    padding: spacing.md,
    backgroundColor: c.bg,
  },
  text: { ...type.displaySmall, color: c.text },
}));
