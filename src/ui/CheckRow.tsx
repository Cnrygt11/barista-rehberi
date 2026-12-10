import { Pressable, Text } from "react-native";

import { makeStyles, useTheme } from "@/theme/ThemeProvider";
import { CheckDot } from "@/ui/CheckDot";
import { spacing } from "@/ui/theme";

interface Props {
  label: string;
  checked: boolean;
  onPress(): void;
  accessibilityLabel?: string;
  /** Dokununca ne olacağı (ör. envanterde pencere açılır). */
  accessibilityHint?: string;
  /** Listede ilk satır değilse üstte ince ayırıcı. */
  divided?: boolean;
}

/** Tamamı dokunulabilir işaret satırı: solda ad, sağda onay dairesi. */
export function CheckRow({ label, checked, onPress, accessibilityLabel, accessibilityHint, divided = false }: Props) {
  const { c } = useTheme();
  const styles = useStyles();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="checkbox"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ checked }}
      android_ripple={{ color: c.track }}
      style={({ pressed }) => [styles.row, divided && styles.divided, pressed && styles.pressed]}
    >
      <Text style={styles.label}>{label}</Text>
      <CheckDot checked={checked} />
    </Pressable>
  );
}

const useStyles = makeStyles(({ c, type }) => ({
  row: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
    paddingVertical: spacing.sm,
  },
  divided: { borderTopWidth: 1, borderTopColor: c.divider },
  pressed: { opacity: 0.85 },
  label: { ...type.body, color: c.text, flexShrink: 1 },
}));
