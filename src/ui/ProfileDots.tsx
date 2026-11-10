import { StyleSheet, Text, View } from "react-native";

import type { Level } from "@/content/types";
import { colors, spacing, typography } from "@/ui/theme";

const DOT_COUNT = 3;

interface Props {
  label: string;
  value: Level;
}

export function ProfileDots({ label, value }: Props) {
  return (
    <View
      style={styles.row}
      accessible
      accessibilityLabel={`${label}: ${value}/${DOT_COUNT}`}
    >
      <Text style={styles.label}>{label}</Text>
      <View style={styles.dots}>
        {Array.from({ length: DOT_COUNT }, (_, i) => (
          <View key={i} style={[styles.dot, i < value && styles.dotFilled]} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  label: { ...typography.caption, color: colors.espresso },
  dots: { flexDirection: "row", gap: spacing.xs },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: colors.caramel,
  },
  dotFilled: { backgroundColor: colors.espresso, borderColor: colors.espresso },
});
