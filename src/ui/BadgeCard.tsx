import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";

import type { Badge } from "@/content/badges";
import { useLang } from "@/i18n/LanguageProvider";
import { format } from "@/strings/format";
import { makeStyles, useTheme } from "@/theme/ThemeProvider";
import { spacing } from "@/ui/theme";

interface Props {
  badge: Badge;
  earned: boolean;
  /** false: kendi etiketi olan bir grubun içinde, ekran okuyucu ayrıca odaklanmaz. */
  accessible?: boolean;
}

/** Madalyonda simge, ad ve nasıl kazanılacağı. Kazanılmamış rozet soluk. */
export function BadgeCard({ badge, earned, accessible = true }: Props) {
  const { t, loc } = useLang();
  const { c } = useTheme();
  const styles = useStyles();
  const name = loc(badge.name);
  const description = loc(badge.description);
  return (
    <View
      style={[styles.card, !earned && styles.locked]}
      accessible={accessible}
      accessibilityLabel={
        !accessible
          ? undefined
          : earned
            ? format(t.ilerleme.badgeEarned, { name })
            : format(t.ilerleme.badgeLocked, { name, description })
      }
    >
      <View style={[styles.medal, earned && styles.medalEarned]}>
        <Ionicons name={badge.icon} size={26} color={earned ? c.onSelected : c.textMuted} />
      </View>
      <Text style={styles.name}>{name}</Text>
      <Text style={styles.description}>{description}</Text>
    </View>
  );
}

const useStyles = makeStyles(({ c, type }) => ({
  // flexGrow: ızgarada aynı satırdaki kartlar eşit boyda (açıklama satır sayısı farklı olsa da).
  card: { flexGrow: 1, gap: spacing.xs, padding: spacing.md, borderRadius: 20, backgroundColor: c.surface },
  locked: { opacity: 0.4 },
  medal: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.xs,
    backgroundColor: c.track,
  },
  medalEarned: { backgroundColor: c.number },
  name: { ...type.cardTitle, color: c.text },
  description: { ...type.caption, color: c.textMuted },
}));
