import { Pressable, Text } from "react-native";

import { makeStyles, useTheme } from "@/theme/ThemeProvider";
import { spacing } from "@/ui/theme";

interface Props {
  label: string;
  onPress(): void;
  /** `primary` seçili renkli; `secondary` yüzey renkli. */
  variant?: "primary" | "secondary";
  /** Butonun üzerinde durduğu zemin; `secondary` zemini ondan ayrışır. */
  on?: "bg" | "surface";
  fullWidth?: boolean;
  accessibilityLabel?: string;
  /** En az yükseklik (dp). */
  minHeight?: number;
  /** Küçük yazı ve dar yatay boşluk (kart içi butonlar). */
  compact?: boolean;
}

/** Tam yuvarlak metin butonu; renkler temadan gelir. */
export function Button({
  label,
  onPress,
  variant = "primary",
  on = "bg",
  fullWidth = false,
  accessibilityLabel,
  minHeight = 44,
  compact = false,
}: Props) {
  const { c } = useTheme();
  const styles = useStyles();
  const primary = variant === "primary";
  const ripple = primary ? c.textMuted : on === "bg" ? c.track : c.textMuted;
  const background = primary ? styles.primary : on === "bg" ? styles.onBg : styles.onSurface;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      android_ripple={{ color: ripple }}
      style={({ pressed }) => [
        styles.base,
        { minHeight },
        compact && styles.compact,
        fullWidth && styles.fullWidth,
        background,
        pressed && styles.pressed,
      ]}
    >
      <Text style={[compact ? styles.labelCompact : styles.label, primary ? styles.primaryText : styles.secondaryText]}>
        {label}
      </Text>
    </Pressable>
  );
}

const useStyles = makeStyles(({ c, type }) => ({
  base: {
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: spacing.lg,
    borderRadius: 999,
    overflow: "hidden",
  },
  compact: { paddingHorizontal: spacing.md },
  fullWidth: { alignSelf: "stretch" },
  primary: { backgroundColor: c.selected },
  onBg: { backgroundColor: c.surface },
  onSurface: { backgroundColor: c.track },
  pressed: { opacity: 0.85 },
  label: { ...type.cardTitle },
  labelCompact: { ...type.label },
  primaryText: { color: c.onSelected },
  secondaryText: { color: c.text },
}));
