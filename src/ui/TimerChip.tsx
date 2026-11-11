import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text } from "react-native";

import { formatClock } from "@/domain/timer";
import { useLang } from "@/i18n/LanguageProvider";
import { makeStyles, useTheme } from "@/theme/ThemeProvider";
import { spacing } from "@/ui/theme";

interface Props {
  remainingMs: number;
  done: boolean;
  onPress(): void;
}

/** Başka adımda çalışan zamanlayıcıyı gösteren hap. */
export function TimerChip({ remainingMs, done, onPress }: Props) {
  const { t } = useLang();
  const { c } = useTheme();
  const styles = useStyles();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={t.timer.chip}
      android_ripple={{ color: c.track }}
      style={({ pressed }) => [styles.chip, pressed && styles.pressed]}
    >
      <Ionicons name="time-outline" size={18} color={c.number} />
      <Text style={styles.text}>{done ? t.timer.done : formatClock(remainingMs)}</Text>
    </Pressable>
  );
}

const useStyles = makeStyles(({ c, type }) => ({
  chip: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: spacing.xs,
    minHeight: 36,
    paddingHorizontal: spacing.md,
    borderRadius: 999,
    backgroundColor: c.surface,
    overflow: "hidden",
  },
  pressed: { opacity: 0.85 },
  text: { ...type.label, color: c.text },
}));
