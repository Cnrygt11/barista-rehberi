import { Pressable, Text, View } from "react-native";

import type { Method } from "@/content/types";
import { useLang } from "@/i18n/LanguageProvider";
import { makeStyles, useTheme } from "@/theme/ThemeProvider";
import { spacing } from "@/ui/theme";

interface Props {
  methods: readonly Method[];
  selectedId: string;
  onSelect: (id: string) => void;
}

/** Hap biçimli yöntem anahtarı. Tek yöntemde gösterilmez. */
export function MethodSelector({ methods, selectedId, onSelect }: Props) {
  const { loc } = useLang();
  const { c } = useTheme();
  const styles = useStyles();
  if (methods.length < 2) return null;
  return (
    <View style={styles.track}>
      {methods.map((method) => {
        const selected = method.id === selectedId;
        return (
          <Pressable
            key={method.id}
            onPress={() => onSelect(method.id)}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            android_ripple={{ color: c.track }}
            style={({ pressed }) => [
              styles.option,
              selected && styles.optionSelected,
              pressed && styles.pressed,
            ]}
          >
            <Text style={[styles.label, selected && styles.labelSelected]}>
              {loc(method.label)}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

// Seçenekler eşit genişlikte; uzun İngilizce etiket ("With an espresso machine")
// kesilmez, kendi yarısında iki satıra kırılır.
const useStyles = makeStyles(({ c, type }) => ({
  track: {
    flexDirection: "row",
    gap: spacing.xs,
    padding: spacing.xs,
    borderRadius: 999,
    backgroundColor: c.surface,
  },
  option: {
    flex: 1,
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 999,
    overflow: "hidden",
  },
  optionSelected: { backgroundColor: c.selected },
  pressed: { opacity: 0.85 },
  label: { ...type.label, color: c.text, textAlign: "center" },
  labelSelected: { color: c.onSelected },
}));
