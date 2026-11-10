import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { makeStyles, useTheme } from "@/theme/ThemeProvider";
import { spacing } from "@/ui/theme";

interface Props {
  title: string;
  heading: string;
  body: string;
  icon: "map-outline" | "basket-outline";
}

/** Henüz açılmamış sekme: üstte sayfa adı, ortada tek boş durum bloğu. */
export function ComingSoon({ title, heading, body, icon }: Props) {
  const { c } = useTheme();
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.screen, { paddingTop: insets.top + spacing.lg }]}>
      <Text accessibilityRole="header" style={styles.title}>
        {title}
      </Text>
      <View style={styles.center}>
        <View style={styles.block}>
          <Ionicons name={icon} size={24} color={c.number} />
          <Text accessibilityRole="header" style={styles.heading}>
            {heading}
          </Text>
          <Text style={styles.body}>{body}</Text>
        </View>
      </View>
    </View>
  );
}

const useStyles = makeStyles(({ c, type }) => ({
  screen: { flex: 1, padding: spacing.md, backgroundColor: c.bg },
  title: { ...type.display, color: c.text },
  center: { flex: 1, justifyContent: "center" },
  block: {
    alignItems: "center",
    gap: spacing.sm,
    padding: spacing.lg,
    borderRadius: 20,
    backgroundColor: c.surface,
  },
  heading: { ...type.displaySmall, color: c.text, textAlign: "center" },
  body: { ...type.body, color: c.textMuted, textAlign: "center" },
}));
