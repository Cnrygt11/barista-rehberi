import { startTransition, useOptimistic } from "react";
import { Pressable, Text, View } from "react-native";

import { makeStyles, useTheme } from "@/theme/ThemeProvider";
import { spacing } from "@/ui/theme";

interface Props<T extends string> {
  label: string;
  options: readonly { value: T; text: string }[];
  value: T;
  onChange(v: T): void;
}

/**
 * Hap biçimli tek seçimli anahtar (radiogroup). Değişiklik transition içinde bildirilir: dil ve
 * tema gibi bütün açık ekranları yeniden çizen geçişler arka planda, dilimlenerek yapılır;
 * dokunulan seçenek iyimser olarak hemen seçili görünür.
 */
export function Segmented<T extends string>({ label, options, value, onChange }: Props<T>) {
  const { c } = useTheme();
  const styles = useStyles();
  const [shown, setShown] = useOptimistic(value);
  const select = (next: T) => {
    if (next === shown) return;
    startTransition(() => {
      setShown(next);
      onChange(next);
    });
  };
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={styles.track}>
      {options.map((option) => {
        const checked = option.value === shown;
        return (
          <Pressable
            key={option.value}
            onPress={() => select(option.value)}
            accessibilityRole="radio"
            accessibilityLabel={option.text}
            accessibilityState={{ checked }}
            android_ripple={{ color: c.track }}
            style={({ pressed }) => [
              styles.option,
              checked && styles.optionChecked,
              pressed && styles.pressed,
            ]}
          >
            <Text style={[styles.text, checked && styles.textChecked]}>{option.text}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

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
    borderRadius: 999,
    overflow: "hidden",
  },
  optionChecked: { backgroundColor: c.selected },
  pressed: { opacity: 0.85 },
  text: { ...type.label, color: c.text, textAlign: "center" },
  textChecked: { color: c.onSelected },
}));
