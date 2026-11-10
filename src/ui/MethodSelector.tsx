import { Pressable, StyleSheet, Text, View } from "react-native";

import type { Method } from "@/content/types";
import { useLang } from "@/i18n/LanguageProvider";
import { colors, radius, spacing, typography } from "@/ui/theme";

interface Props {
  methods: readonly Method[];
  selectedId: string;
  onSelect: (id: string) => void;
}

export function MethodSelector({ methods, selectedId, onSelect }: Props) {
  const { loc } = useLang();
  if (methods.length < 2) return null;
  return (
    <View style={styles.row}>
      {methods.map((method) => {
        const selected = method.id === selectedId;
        return (
          <Pressable
            key={method.id}
            onPress={() => onSelect(method.id)}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            style={[styles.pill, selected && styles.pillSelected]}
          >
            <Text style={[styles.label, selected && styles.labelSelected]}>{loc(method.label)}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  pill: {
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.caramel,
    backgroundColor: colors.milk,
  },
  pillSelected: { backgroundColor: colors.espresso, borderColor: colors.espresso },
  label: { ...typography.body, fontWeight: "600", color: colors.espresso },
  labelSelected: { color: colors.milk },
});
